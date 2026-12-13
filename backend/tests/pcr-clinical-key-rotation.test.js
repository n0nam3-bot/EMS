import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import pg from "pg";
import { applyMigrations, ensureRuntimeRole } from "../migrate.js";
import { decryptPcrClinicalDetails, encryptPcrClinicalDetails } from "../backend_pcr_crypto.js";
import { getTenantClinicalKeyRotationStatus, rotateTenantClinicalKeyBatch } from "../backend_pcr_key_rotation.js";

const ADMIN_URL = process.env.TEST_DATABASE_URL || "postgres://ems_app:dev_only_change_me@localhost:5432/ems_dispatch_test";
const RUNTIME_PASSWORD = "pcr_rotation_runtime_test_password";
const TENANT_A = "ca111111-1111-4111-8111-111111111111";
const TENANT_B = "cb222222-2222-4222-8222-222222222222";
const USER_A = "ca333333-3333-4333-8333-333333333333";
const USER_B = "cb444444-4444-4444-8444-444444444444";
const PROTOCOL_A = "ca555555-5555-4555-8555-555555555555";
const INCIDENT_DRAFT = "ca666666-6666-4666-8666-666666666661";
const INCIDENT_FINAL = "ca666666-6666-4666-8666-666666666662";
const PCR_DRAFT = "ca777777-7777-4777-8777-777777777771";
const PCR_FINAL = "ca777777-7777-4777-8777-777777777772";
const originalEnv = Object.fromEntries([
  "EMS_PCR_ENCRYPTION_KEY_V1", "EMS_PCR_ENCRYPTION_KEY_V2", "EMS_PCR_ENCRYPTION_ACTIVE_VERSION", "EMS_PCR_CLINICAL_ENABLED",
].map((key) => [key, process.env[key]]));

let adminClient;
let runtimePool;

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
  } finally {
    client.release();
  }
}

before(async () => {
  process.env.EMS_PCR_ENCRYPTION_KEY_V1 = "41".repeat(32);
  process.env.EMS_PCR_ENCRYPTION_KEY_V2 = "42".repeat(32);
  process.env.EMS_PCR_ENCRYPTION_ACTIVE_VERSION = "1";
  process.env.EMS_PCR_CLINICAL_ENABLED = "true";

  adminClient = new pg.Client({ connectionString: ADMIN_URL });
  await adminClient.connect();
  // Only the disposable CI database may be dropped/recreated by this suite.
  await adminClient.query("DROP SCHEMA public CASCADE");
  await adminClient.query("CREATE SCHEMA public");
  await applyMigrations(adminClient, "./migrations");
  await ensureRuntimeRole(adminClient, RUNTIME_PASSWORD);
  const runtimeUrl = ADMIN_URL.replace(/\/\/[^@]+@/, `//ems_app_runtime:${RUNTIME_PASSWORD}@`);
  runtimePool = new pg.Pool({ connectionString: runtimeUrl, max: 3 });

  await adminClient.query(
    `INSERT INTO tenants (tenant_id, legal_name, display_name, regulatory_state, encryption_key_ref)
     VALUES ($1, 'Rotation Test A', 'Rotation Test A', 'NY', 'test-only'),
            ($2, 'Rotation Test B', 'Rotation Test B', 'NY', 'test-only')`,
    [TENANT_A, TENANT_B],
  );
  await adminClient.query(
    `INSERT INTO users (user_id, tenant_id, email, display_name, role)
     VALUES ($1, $2, 'key-admin-a@example.test', 'Invented Key Admin A', 'it_admin'),
            ($3, $4, 'key-admin-b@example.test', 'Invented Key Admin B', 'it_admin')`,
    [USER_A, TENANT_A, USER_B, TENANT_B],
  );
  await adminClient.query(
    `INSERT INTO protocol_sets (protocol_set_id, tenant_id, issuing_authority, version_label, effective_from)
     VALUES ($1, $2, 'Invented Test Authority', 'rotation-v1', CURRENT_DATE)`,
    [PROTOCOL_A, TENANT_A],
  );
  await adminClient.query(
    `INSERT INTO incidents (incident_id, tenant_id, incident_type, priority, protocol_set_id, scene_address)
     VALUES ($1, $2, 'emergency_911', 'routine', $3, 'Invented draft test location'),
            ($4, $2, 'emergency_911', 'routine', $3, 'Invented finalized test location')`,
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
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test("rotation re-encrypts eligible tenant records in batches and never edits finalized charts", async () => {
  const inventedDraft = { patient: { fullName: "Invented Rotation Patient A" }, assessment: { chiefComplaint: "Training-only example" } };
  const inventedFinal = { patient: { fullName: "Invented Finalized Patient B" }, assessment: { chiefComplaint: "Finalized training example" } };
  const oldDraft = encryptPcrClinicalDetails(inventedDraft, TENANT_A, PCR_DRAFT);
  const oldFinal = encryptPcrClinicalDetails(inventedFinal, TENANT_A, PCR_FINAL);
  const fixedTimestamp = "2026-01-01T00:00:00.000Z";

  await withTenant(TENANT_A, USER_A, async (client) => {
    await client.query(
      `INSERT INTO pcr_clinical_details
         (pcr_id, tenant_id, encrypted_payload, key_version, revision, updated_by_user_id, updated_at)
       VALUES ($1, $2, $3, $4, 7, $5, $6), ($7, $2, $8, $4, 3, $5, $9)`,
      [PCR_DRAFT, TENANT_A, oldDraft.encryptedPayload, oldDraft.keyVersion, USER_A, fixedTimestamp, PCR_FINAL, oldFinal.encryptedPayload, "2026-01-02T00:00:00.000Z"],
    );
  });
  await adminClient.query("UPDATE patient_care_records SET finalized_at = now() WHERE pcr_id = $1", [PCR_FINAL]);

  process.env.EMS_PCR_ENCRYPTION_ACTIVE_VERSION = "2";
  const initial = await withTenant(TENANT_A, USER_A, (client) => getTenantClinicalKeyRotationStatus(client, TENANT_A));
  assert.equal(initial.totalRecords, 2);
  assert.equal(initial.pendingRotationRecords, 2);
  assert.equal(initial.eligibleRecords, 1);
  assert.equal(initial.protectedFinalizedRecords, 1);
  assert.equal(initial.retirementSafe, false);
  assert.deepEqual(initial.referencedOldVersions, [1]);

  const firstBatch = await withTenant(TENANT_A, USER_A, (client) =>
    rotateTenantClinicalKeyBatch(client, TENANT_A, { tenantId: TENANT_A, userId: USER_A }, 1),
  );
  assert.equal(firstBatch.rotatedCount, 1);
  assert.equal(firstBatch.eligibleWorkComplete, true);
  assert.equal(firstBatch.retirementSafe, false, "the finalized chart still references the previous key");
  assert.equal(firstBatch.status.protectedFinalizedRecords, 1);

  const records = await withTenant(TENANT_A, USER_A, async (client) => (await client.query(
    `SELECT pcr_id, encrypted_payload, key_version, revision, updated_at
       FROM pcr_clinical_details WHERE tenant_id = $1 ORDER BY pcr_id`,
    [TENANT_A],
  )).rows);
  const draft = records.find((row) => row.pcr_id === PCR_DRAFT);
  const final = records.find((row) => row.pcr_id === PCR_FINAL);
  assert.equal(Number(draft.key_version), 2);
  assert.equal(Number(draft.revision), 7, "cryptographic maintenance must not create a clinical revision");
  assert.equal(new Date(draft.updated_at).toISOString(), fixedTimestamp, "rotation must preserve clinical updated_at");
  assert.deepEqual(decryptPcrClinicalDetails(draft.encrypted_payload, 2, TENANT_A, PCR_DRAFT), inventedDraft);
  assert.equal(Number(final.key_version), 1, "the finalized record must retain its original key version");
  assert.deepEqual(decryptPcrClinicalDetails(final.encrypted_payload, 1, TENANT_A, PCR_FINAL), inventedFinal);

  const retry = await withTenant(TENANT_A, USER_A, (client) =>
    rotateTenantClinicalKeyBatch(client, TENANT_A, { tenantId: TENANT_A, userId: USER_A }, 1),
  );
  assert.equal(retry.rotatedCount, 0, "a repeated batch is safe and does not rewrite active-key records");
  assert.equal(retry.status.pendingRotationRecords, 1);
  assert.equal(retry.status.protectedFinalizedRecords, 1);
  assert.equal(retry.retirementSafe, false);

  const audit = await adminClient.query(
    `SELECT action, table_name, record_id, detail
       FROM audit_log WHERE tenant_id = $1 AND table_name = 'pcr_clinical_details'
       ORDER BY audit_id`,
    [TENANT_A],
  );
  const rotationEntry = audit.rows.find((row) => row.action === "update" && row.record_id === PCR_DRAFT && row.detail?.operation === "clinical_key_rotation");
  assert.ok(rotationEntry, "rotation must leave an attributable audit event");
  assert.deepEqual(rotationEntry.detail, {
    operation: "clinical_key_rotation", fromKeyVersion: 1, toKeyVersion: 2, revision: 7,
  });
  assert.equal(JSON.stringify(rotationEntry.detail).includes("Invented Rotation Patient A"), false);

  const otherTenantStatus = await withTenant(TENANT_B, USER_B, (client) => getTenantClinicalKeyRotationStatus(client, TENANT_B));
  assert.equal(otherTenantStatus.totalRecords, 0, "the tenant-scoped status query must not reveal another agency's records");

  delete process.env.EMS_PCR_ENCRYPTION_KEY_V1;
  const missingKeyStatus = await withTenant(TENANT_A, USER_A, (client) => getTenantClinicalKeyRotationStatus(client, TENANT_A));
  assert.deepEqual(missingKeyStatus.missingKeyVersions, [1]);
  await assert.rejects(
    () => withTenant(TENANT_A, USER_A, (client) =>
      rotateTenantClinicalKeyBatch(client, TENANT_A, { tenantId: TENANT_A, userId: USER_A }, 1),
    ),
    /older clinical key versions are missing/i,
  );
});
