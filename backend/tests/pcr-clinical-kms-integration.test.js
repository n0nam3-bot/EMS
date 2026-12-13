import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import pg from "pg";
import { applyMigrations, ensureRuntimeRole } from "../migrate.js";
import { UPGRADE_PCR_KMS_SQL } from "../scripts/upgrade_pcr_kms.js";
import { encryptPcrClinicalDetails } from "../backend_pcr_crypto.js";
import { configureTenantClinicalKms, decryptTenantPcrClinicalDetails, encryptTenantPcrClinicalDetails, getTenantClinicalEncryptionStatus, rotateTenantKmsDataKey } from "../backend_pcr_kms.js";
import { getTenantClinicalKeyRotationStatus, rotateTenantClinicalKeyBatch } from "../backend_pcr_key_rotation.js";

const ADMIN_URL = process.env.TEST_DATABASE_URL || "postgres://ems_app:dev_only_change_me@localhost:5432/ems_dispatch_test";
const RUNTIME_PASSWORD = "pcr_kms_runtime_test_password";
const TENANT_A = "da111111-1111-4111-8111-111111111111";
const TENANT_B = "db222222-2222-4222-8222-222222222222";
const USER_A = "da333333-3333-4333-8333-333333333333";
const USER_B = "db444444-4444-4444-8444-444444444444";
const PROTOCOL_A = "da555555-5555-4555-8555-555555555555";
const INCIDENT_DRAFT = "da666666-6666-4666-8666-666666666661";
const INCIDENT_FINAL = "da666666-6666-4666-8666-666666666662";
const PCR_DRAFT = "da777777-7777-4777-8777-777777777771";
const PCR_FINAL = "da777777-7777-4777-8777-777777777772";
const KEY_ARN = "arn:aws:kms:us-east-1:123456789012:key/123e4567-e89b-12d3-a456-426614174000";
const originalEnv = Object.fromEntries([
  "EMS_PCR_ENCRYPTION_KEY_V1", "EMS_PCR_ENCRYPTION_ACTIVE_VERSION", "EMS_PCR_CLINICAL_ENABLED",
  "AWS_REGION", "AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_SESSION_TOKEN",
].map((key) => [key, process.env[key]]));
const originalFetch = globalThis.fetch;
const keyEnvelopes = new Map();
let generatedKey = 0;
const generateGate = { blockNext: false, started: null, release: null };
let adminClient;
let runtimePool;

function kmsResponse(payload, ok = true) {
  return { ok, async json() { return payload; } };
}
async function fakeKmsFetch(_url, options) {
  const action = options.headers["x-amz-target"]?.replace("TrentService.", "");
  const body = JSON.parse(options.body || "{}");
  if (action === "DescribeKey") {
    return kmsResponse({ KeyMetadata: {
      Arn: KEY_ARN, KeyManager: "CUSTOMER", KeySpec: "SYMMETRIC_DEFAULT",
      KeyUsage: "ENCRYPT_DECRYPT", KeyState: "Enabled",
    } });
  }
  if (action === "ListResourceTags") {
    return kmsResponse({ Tags: [{ TagKey: "EMS-Tenant-Id", TagValue: TENANT_A }] });
  }
  if (action === "GenerateDataKey") {
    if (generateGate.blockNext) {
      generateGate.blockNext = false;
      generateGate.started?.();
      await new Promise((resolve) => { generateGate.release = resolve; });
    }
    assert.equal(body.KeySpec, "AES_256");
    assert.equal(body.EncryptionContext.Application, "EMS");
    assert.equal(body.EncryptionContext.Purpose, "pcr-clinical-details");
    assert.ok([TENANT_A, TENANT_B].includes(body.EncryptionContext.TenantId));
    assert.ok(Number(body.EncryptionContext.KeyVersion) >= 2);
    generatedKey += 1;
    const plaintext = Buffer.alloc(32, generatedKey);
    const ciphertext = Buffer.alloc(80, generatedKey + 16);
    keyEnvelopes.set(ciphertext.toString("base64"), { plaintext, context: body.EncryptionContext });
    return kmsResponse({ KeyId: KEY_ARN, Plaintext: plaintext.toString("base64"), CiphertextBlob: ciphertext.toString("base64") });
  }
  if (action === "Decrypt") {
    const envelope = keyEnvelopes.get(body.CiphertextBlob);
    if (!envelope || JSON.stringify(envelope.context) !== JSON.stringify(body.EncryptionContext)) return kmsResponse({ message: "invalid envelope or context" }, false);
    return kmsResponse({ KeyId: KEY_ARN, Plaintext: envelope.plaintext.toString("base64") });
  }
  return kmsResponse({ message: "unsupported action" }, false);
}

async function withTenant(tenantId, userId, fn) {
  const client = await runtimePool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "SELECT set_config('app.current_tenant_id', $1, true), set_config('app.current_user_id', $2, true)",
      [tenantId, userId],
    );
    const value = await fn(client);
    await client.query("COMMIT");
    return value;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally { client.release(); }
}

async function waitForTenantShareLockWait(timeoutMs = 3000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const waiting = await adminClient.query(`
      SELECT 1 FROM pg_stat_activity
       WHERE pid <> pg_backend_pid()
         AND wait_event_type = 'Lock'
         AND application_name = 'ems-kms-race-test'
       LIMIT 1
    `);
    if (waiting.rowCount) return true;
    await new Promise((resolve) => setTimeout(resolve, 15));
  }
  return false;
}

before(async () => {
  process.env.EMS_PCR_ENCRYPTION_KEY_V1 = "51".repeat(32);
  process.env.EMS_PCR_ENCRYPTION_ACTIVE_VERSION = "1";
  process.env.EMS_PCR_CLINICAL_ENABLED = "true";
  process.env.AWS_REGION = "us-east-1";
  process.env.AWS_ACCESS_KEY_ID = "AKIAEMSINTEGRATION";
  process.env.AWS_SECRET_ACCESS_KEY = "integration-only-not-a-real-secret";
  delete process.env.AWS_SESSION_TOKEN;
  globalThis.fetch = fakeKmsFetch;

  adminClient = new pg.Client({ connectionString: ADMIN_URL });
  await adminClient.connect();
  // This suite is run only against the disposable TEST_DATABASE_URL database.
  await adminClient.query("DROP SCHEMA public CASCADE");
  await adminClient.query("CREATE SCHEMA public");
  await applyMigrations(adminClient, "./migrations");
  // The KMS upgrade must be safe to replay exactly like the existing upgrades.
  await adminClient.query("BEGIN");
  await adminClient.query(UPGRADE_PCR_KMS_SQL);
  await adminClient.query("COMMIT");
  await ensureRuntimeRole(adminClient, RUNTIME_PASSWORD);
  const runtimeUrl = ADMIN_URL.replace(/\/\/[^@]+@/, `//ems_app_runtime:${RUNTIME_PASSWORD}@`);
  runtimePool = new pg.Pool({ connectionString: runtimeUrl, max: 3, application_name: "ems-kms-race-test" });

  await adminClient.query(
    `INSERT INTO tenants (tenant_id, legal_name, display_name, regulatory_state, encryption_key_ref)
     VALUES ($1, 'Invented KMS Tenant A', 'Invented KMS Tenant A', 'NY', 'not-yet-used'),
            ($2, 'Invented KMS Tenant B', 'Invented KMS Tenant B', 'NY', 'not-yet-used')`,
    [TENANT_A, TENANT_B],
  );
  await adminClient.query(
    `INSERT INTO users (user_id, tenant_id, email, display_name, role)
     VALUES ($1, $2, 'kms-it-a@example.test', 'Invented KMS IT Admin A', 'it_admin'),
            ($3, $4, 'kms-it-b@example.test', 'Invented KMS IT Admin B', 'it_admin')`,
    [USER_A, TENANT_A, USER_B, TENANT_B],
  );
  await adminClient.query(
    `INSERT INTO protocol_sets (protocol_set_id, tenant_id, issuing_authority, version_label, effective_from)
     VALUES ($1, $2, 'Invented Test Authority', 'kms-v1', CURRENT_DATE)`,
    [PROTOCOL_A, TENANT_A],
  );
  await adminClient.query(
    `INSERT INTO incidents (incident_id, tenant_id, incident_type, priority, protocol_set_id, scene_address)
     VALUES ($1, $2, 'emergency_911', 'routine', $3, 'Invented KMS draft location'),
            ($4, $2, 'emergency_911', 'routine', $3, 'Invented KMS finalized location')`,
    [INCIDENT_DRAFT, TENANT_A, PROTOCOL_A, INCIDENT_FINAL],
  );
  await adminClient.query(
    `INSERT INTO patient_care_records (pcr_id, tenant_id, incident_id)
     VALUES ($1, $2, $3), ($4, $2, $5)`,
    [PCR_DRAFT, TENANT_A, INCIDENT_DRAFT, PCR_FINAL, INCIDENT_FINAL],
  );
});

after(async () => {
  if (runtimePool) await runtimePool.end();
  if (adminClient) await adminClient.end();
  globalThis.fetch = originalFetch;
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test("tenant KMS provisioning wraps per-tenant keys, isolates access and rotates without changing finalized PCRs", async () => {
  const oldDraftValue = { patient: { fullName: "Invented Legacy Draft Patient" }, assessment: { chiefComplaint: "Training scenario" } };
  const oldFinalValue = { patient: { fullName: "Invented Legacy Final Patient" }, assessment: { chiefComplaint: "Finalized training scenario" } };
  const oldDraft = encryptPcrClinicalDetails(oldDraftValue, TENANT_A, PCR_DRAFT);
  const oldFinal = encryptPcrClinicalDetails(oldFinalValue, TENANT_A, PCR_FINAL);
  await withTenant(TENANT_A, USER_A, async (client) => {
    await client.query(
      `INSERT INTO pcr_clinical_details
         (pcr_id, tenant_id, encrypted_payload, key_version, revision, updated_by_user_id)
       VALUES ($1, $2, $3, $4, 4, $5), ($6, $2, $7, $4, 2, $5)`,
      [PCR_DRAFT, TENANT_A, oldDraft.encryptedPayload, oldDraft.keyVersion, USER_A, PCR_FINAL, oldFinal.encryptedPayload],
    );
  });
  await adminClient.query("UPDATE patient_care_records SET finalized_at = now() WHERE pcr_id = $1", [PCR_FINAL]);

  // Hold the provisioning transaction after it has locked the tenant row but
  // while GenerateDataKey is in flight. A concurrent new-chart encryption
  // must wait, then select the committed KMS version rather than legacy V1.
  let signalGenerateStarted;
  const generateStarted = new Promise((resolve) => { signalGenerateStarted = resolve; });
  generateGate.started = signalGenerateStarted;
  generateGate.blockNext = true;
  const provisioningPromise = withTenant(TENANT_A, USER_A, (client) =>
    configureTenantClinicalKms(client, TENANT_A, { tenantId: TENANT_A, userId: USER_A }, KEY_ARN),
  );
  await generateStarted;
  let signalWriterStarted;
  const writerStarted = new Promise((resolve) => { signalWriterStarted = resolve; });
  let concurrentWritePromise;
  let writerOutcome = "not-started";
  try {
    concurrentWritePromise = withTenant(TENANT_A, USER_A, async (client) => {
      signalWriterStarted();
      return encryptTenantPcrClinicalDetails(
        client,
        { patient: { fullName: "Invented Concurrent Writer" }, assessment: { chiefComplaint: "Training concurrency case" } },
        TENANT_A,
        "da777777-7777-4777-8777-777777777773",
      );
    });
    await writerStarted;
    writerOutcome = await waitForTenantShareLockWait()
      ? "waited-for-provisioning-lock"
      : "no-provisioning-lock-observed";
  } finally {
    generateGate.release?.();
    generateGate.release = null;
    generateGate.started = null;
  }
  const [provisioned, concurrentWrite] = await Promise.all([provisioningPromise, concurrentWritePromise]);
  assert.equal(writerOutcome, "waited-for-provisioning-lock", "new chart writes wait while tenant KMS provisioning holds the row update lock");
  assert.equal(provisioned.provider, "aws-kms-envelope");
  assert.equal(provisioned.activeVersion, 2, "legacy environment key V1 remains readable; KMS starts at V2");
  assert.equal(concurrentWrite.keyVersion, provisioned.activeVersion, "the waiting writer resumes with the committed KMS data-key version");
  const actorTenantUnique = await adminClient.query(`
    SELECT EXISTS (
      SELECT 1 FROM pg_constraint
       WHERE conrelid = 'public.users'::regclass
         AND conname = 'users_user_id_tenant_id_unique'
         AND contype = 'u'
    ) AS present
  `);
  assert.equal(actorTenantUnique.rows[0].present, true, "composite actor/tenant FK has a database-enforced unique target");

  const privilegeState = await adminClient.query(`
    SELECT c.relrowsecurity, c.relforcerowsecurity,
           has_table_privilege('ems_app_runtime', 'tenant_clinical_kms_key_versions', 'UPDATE') AS can_update_envelopes,
           has_function_privilege('ems_app_runtime', 'configure_tenant_clinical_kms(text,smallint,smallint,bytea)', 'EXECUTE') AS can_configure
      FROM pg_class c WHERE c.oid = 'tenant_clinical_kms_key_versions'::regclass
  `);
  assert.equal(privilegeState.rows[0].relrowsecurity, true);
  assert.equal(privilegeState.rows[0].relforcerowsecurity, true);
  assert.equal(privilegeState.rows[0].can_update_envelopes, false);
  assert.equal(privilegeState.rows[0].can_configure, true);
  const dbKeyConfig = await withTenant(TENANT_A, USER_A, async (client) => (await client.query(
    "SELECT kms_key_arn, legacy_max_key_version, active_key_version FROM tenant_clinical_kms_config WHERE tenant_id = $1",
    [TENANT_A],
  )).rows[0]);
  assert.equal(dbKeyConfig.kms_key_arn, KEY_ARN);
  assert.equal(Number(dbKeyConfig.legacy_max_key_version), 1);
  assert.equal(Number(dbKeyConfig.active_key_version), 2);
  const storedEnvelope = await adminClient.query(
    "SELECT encrypted_data_key FROM tenant_clinical_kms_key_versions WHERE tenant_id = $1 AND key_version = 2",
    [TENANT_A],
  );
  assert.notDeepEqual(storedEnvelope.rows[0].encrypted_data_key, Buffer.alloc(32, 1), "database stores the KMS ciphertext blob, not plaintext data key material");

  const newValue = { patient: { fullName: "Invented KMS Patient" }, assessment: { chiefComplaint: "New training scenario" } };
  const encryptedNew = await withTenant(TENANT_A, USER_A, (client) => encryptTenantPcrClinicalDetails(client, newValue, TENANT_A, PCR_DRAFT));
  assert.equal(encryptedNew.keyVersion, 2);
  const decryptedNew = await withTenant(TENANT_A, USER_A, (client) => decryptTenantPcrClinicalDetails(client, encryptedNew.encryptedPayload, encryptedNew.keyVersion, TENANT_A, PCR_DRAFT));
  assert.deepEqual(decryptedNew, newValue);

  const rotated = await withTenant(TENANT_A, USER_A, (client) =>
    rotateTenantKmsDataKey(client, TENANT_A, { tenantId: TENANT_A, userId: USER_A }),
  );
  assert.equal(rotated.activeVersion, 3);
  const previousKmsVersionStillReads = await withTenant(TENANT_A, USER_A, (client) => decryptTenantPcrClinicalDetails(client, encryptedNew.encryptedPayload, encryptedNew.keyVersion, TENANT_A, PCR_DRAFT));
  assert.deepEqual(previousKmsVersionStillReads, newValue, "old wrapped data keys remain usable after a new KMS data-key version is activated");
  const status = await withTenant(TENANT_A, USER_A, (client) => getTenantClinicalEncryptionStatus(client, TENANT_A));
  assert.equal(status.kmsConfigured, true);
  assert.equal(status.activeVersion, 3);
  assert.deepEqual(status.configuredVersions, [1, 2, 3]);

  const beforeBatch = await withTenant(TENANT_A, USER_A, (client) => getTenantClinicalKeyRotationStatus(client, TENANT_A));
  assert.equal(beforeBatch.pendingRotationRecords, 2);
  assert.equal(beforeBatch.eligibleRecords, 1);
  assert.equal(beforeBatch.protectedFinalizedRecords, 1);
  assert.equal(beforeBatch.retirementSafe, false);
  const batch = await withTenant(TENANT_A, USER_A, (client) => rotateTenantClinicalKeyBatch(client, TENANT_A, { tenantId: TENANT_A, userId: USER_A }, 1));
  assert.equal(batch.rotatedCount, 1);
  assert.equal(batch.status.activeVersion, 3);
  assert.equal(batch.status.eligibleRecords, 0);
  assert.equal(batch.retirementSafe, false, "finalized record keeps its original key reference and blocks retirement");
  const records = await withTenant(TENANT_A, USER_A, async (client) => (await client.query(
    "SELECT pcr_id, encrypted_payload, key_version FROM pcr_clinical_details WHERE tenant_id = $1",
    [TENANT_A],
  )).rows);
  const draft = records.find((row) => row.pcr_id === PCR_DRAFT);
  const final = records.find((row) => row.pcr_id === PCR_FINAL);
  assert.equal(Number(draft.key_version), 3);
  assert.deepEqual(await withTenant(TENANT_A, USER_A, (client) => decryptTenantPcrClinicalDetails(client, draft.encrypted_payload, draft.key_version, TENANT_A, PCR_DRAFT)), oldDraftValue);
  assert.equal(Number(final.key_version), 1);
  assert.deepEqual(final.encrypted_payload, oldFinal.encryptedPayload);

  const otherTenantRead = await withTenant(TENANT_B, USER_B, async (client) => (await client.query(
    "SELECT tenant_id FROM tenant_clinical_kms_config WHERE tenant_id = $1", [TENANT_A],
  )).rows);
  assert.equal(otherTenantRead.length, 0, "RLS hides another tenant's KMS configuration");
  await assert.rejects(
    () => withTenant(TENANT_A, USER_A, (client) => client.query(
      "UPDATE tenants SET encryption_key_ref = 'not-yet-used' WHERE tenant_id = $1", [TENANT_A],
    )),
    (error) => error.code === "P0001",
    "runtime SQL cannot directly replace the protected tenant KMS reference",
  );
  await assert.rejects(
    () => withTenant(TENANT_A, USER_A, (client) => client.query(
      "UPDATE tenant_clinical_kms_key_versions SET encrypted_data_key = $3 WHERE tenant_id = $1 AND key_version = $2",
      [TENANT_A, 2, Buffer.alloc(80, 0x33)],
    )),
    (error) => error.code === "42501",
    "runtime role has no direct DML privilege on wrapped-key history",
  );
  await assert.rejects(
    () => withTenant(TENANT_B, USER_B, (client) => configureTenantClinicalKms(client, TENANT_B, { tenantId: TENANT_B, userId: USER_B }, KEY_ARN)),
    (error) => error.code === "AWS_KMS_CONFIG",
    "a tenant cannot attach a CMK whose EMS-Tenant-Id resource tag belongs to another tenant",
  );
  await assert.rejects(
    () => adminClient.query(
      `INSERT INTO tenant_clinical_kms_config
         (tenant_id, kms_key_arn, legacy_max_key_version, active_key_version, configured_by_user_id)
       VALUES ($1, $2, 1, 2, $3)`,
      [TENANT_B, KEY_ARN, USER_B],
    ),
    (error) => error.code === "23505",
    "the database independently prevents one AWS KMS customer key ARN from being assigned to multiple tenants",
  );
});
