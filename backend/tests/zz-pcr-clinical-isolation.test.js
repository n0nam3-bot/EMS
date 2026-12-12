import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import pg from "pg";
import { applyMigrations, ensureRuntimeRole } from "../migrate.js";

const ADMIN_URL = process.env.TEST_DATABASE_URL || "postgres://ems_app:dev_only_change_me@localhost:5432/ems_dispatch_test";
const RUNTIME_PASSWORD = "pcr_clinical_runtime_test_password";
const TENANT_A = "a1111111-1111-4111-8111-111111111111";
const TENANT_B = "b2222222-2222-4222-8222-222222222222";
const USER_A = "a3333333-3333-4333-8333-333333333333";
const USER_B = "b4444444-4444-4444-8444-444444444444";
const PROTOCOL_SET_A = "a5555555-5555-4555-8555-555555555555";
const INCIDENT_A = "a6666666-6666-4666-8666-666666666666";
const PCR_A = "a7777777-7777-4777-8777-777777777777";

let adminClient;
let runtimePool;

async function withTenant(tenantId, fn, userId = "") {
  const client = await runtimePool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "SELECT set_config('app.current_tenant_id', $1, true), set_config('app.current_user_id', $2, true)",
      [tenantId, userId],
    );
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

before(async () => {
  adminClient = new pg.Client({ connectionString: ADMIN_URL });
  await adminClient.connect();
  // This is the same disposable PostGIS database used by the backend suite.
  // Never point TEST_DATABASE_URL at production or a database containing data.
  await adminClient.query("DROP SCHEMA public CASCADE");
  await adminClient.query("CREATE SCHEMA public");
  await applyMigrations(adminClient, "./migrations");
  await ensureRuntimeRole(adminClient, RUNTIME_PASSWORD);
  const runtimeUrl = ADMIN_URL.replace(/\/\/[^@]+@/, `//ems_app_runtime:${RUNTIME_PASSWORD}@`);
  runtimePool = new pg.Pool({ connectionString: runtimeUrl, max: 3 });

  await adminClient.query(
    `INSERT INTO tenants (tenant_id, legal_name, display_name, regulatory_state, encryption_key_ref)
     VALUES ($1, 'Clinical Test A', 'Clinical Test A', 'NY', 'test-only'),
            ($2, 'Clinical Test B', 'Clinical Test B', 'NY', 'test-only')`,
    [TENANT_A, TENANT_B],
  );
  await adminClient.query(
    `INSERT INTO users (user_id, tenant_id, email, display_name, role)
     VALUES ($1, $2, 'clinical-a@example.test', 'Clinical User A', 'crew'),
            ($3, $4, 'clinical-b@example.test', 'Clinical User B', 'crew')`,
    [USER_A, TENANT_A, USER_B, TENANT_B],
  );
  await adminClient.query(
    `INSERT INTO protocol_sets (protocol_set_id, tenant_id, issuing_authority, version_label, effective_from)
     VALUES ($1, $2, 'Test Authority', 'clinical-test-v1', CURRENT_DATE)`,
    [PROTOCOL_SET_A, TENANT_A],
  );
  await adminClient.query(
    `INSERT INTO incidents (incident_id, tenant_id, incident_type, priority, protocol_set_id, scene_address)
     VALUES ($1, $2, 'emergency_911', 'routine', $3, 'Invented clinical isolation test')`,
    [INCIDENT_A, TENANT_A, PROTOCOL_SET_A],
  );
  await adminClient.query(
    `INSERT INTO patient_care_records (pcr_id, tenant_id, incident_id)
     VALUES ($1, $2, $3)`,
    [PCR_A, TENANT_A, INCIDENT_A],
  );
});

after(async () => {
  if (runtimePool) await runtimePool.end();
  if (adminClient) await adminClient.end();
});

test("clinical details and metadata history are tenant-isolated, immutable after finalization, and runtime-restricted", async () => {
  const ciphertext = Buffer.from("invented test ciphertext — never patient data", "utf8");

  // Exercise the composite tenant/PCR foreign key before any child row claims
  // the globally unique pcr_id primary key. Otherwise the primary-key error
  // masks the tenant-binding constraint that this assertion is meant to test.
  await assert.rejects(
    () => withTenant(TENANT_B, (client) => client.query(
      `INSERT INTO pcr_clinical_details
         (pcr_id, tenant_id, encrypted_payload, key_version, revision, updated_by_user_id)
       VALUES ($1, $2, $3, 1, 1, $4)`,
      [PCR_A, TENANT_B, ciphertext, USER_B],
    ), USER_B),
    /pcr_clinical_details_parent_fk|foreign key/i,
    "a tenant cannot attach its own tenant id to another tenant's PCR",
  );

  await withTenant(TENANT_A, async (client) => {
    await client.query(
      `INSERT INTO pcr_clinical_details
         (pcr_id, tenant_id, encrypted_payload, key_version, revision, updated_by_user_id)
       VALUES ($1, $2, $3, 1, 1, $4)`,
      [PCR_A, TENANT_A, ciphertext, USER_A],
    );
    await client.query(
      `INSERT INTO pcr_clinical_detail_events
         (pcr_id, tenant_id, revision, key_version, payload_sha256, actor_user_id, action)
       VALUES ($1, $2, 1, 1, $3, $4, 'created')`,
      [PCR_A, TENANT_A, "a".repeat(64), USER_A],
    );
  }, USER_A);

  const ownDetails = await withTenant(TENANT_A, (client) =>
    client.query("SELECT pcr_id FROM pcr_clinical_details WHERE pcr_id = $1", [PCR_A]), USER_A,
  );
  const otherDetails = await withTenant(TENANT_B, (client) =>
    client.query("SELECT pcr_id FROM pcr_clinical_details WHERE pcr_id = $1", [PCR_A]), USER_B,
  );
  const otherEvents = await withTenant(TENANT_B, (client) =>
    client.query("SELECT event_id FROM pcr_clinical_detail_events WHERE pcr_id = $1", [PCR_A]), USER_B,
  );
  assert.equal(ownDetails.rows.length, 1, "the owning tenant can read its PCR clinical details");
  assert.equal(otherDetails.rows.length, 0, "a different tenant cannot read the encrypted clinical details");
  assert.equal(otherEvents.rows.length, 0, "a different tenant cannot read clinical revision metadata");

  await adminClient.query("UPDATE patient_care_records SET finalized_at = now() WHERE pcr_id = $1", [PCR_A]);
  await assert.rejects(
    () => withTenant(TENANT_A, (client) => client.query(
      "UPDATE pcr_clinical_details SET revision = 2 WHERE pcr_id = $1",
      [PCR_A],
    ), USER_A),
    /finalized/i,
    "the database must block clinical-detail edits after PCR finalization",
  );
  await assert.rejects(
    () => withTenant(TENANT_A, (client) => client.query(
      `INSERT INTO pcr_clinical_detail_events
         (pcr_id, tenant_id, revision, key_version, payload_sha256, actor_user_id, action)
       VALUES ($1, $2, 2, 1, $3, $4, 'updated')`,
      [PCR_A, TENANT_A, "b".repeat(64), USER_A],
    ), USER_A),
    /finalized/i,
    "the database must block revision events for finalized PCRs",
  );

  const grants = await adminClient.query(
    `SELECT
       has_table_privilege('ems_app_runtime', 'public.pcr_clinical_details', 'DELETE') AS details_delete,
       has_table_privilege('ems_app_runtime', 'public.pcr_clinical_detail_events', 'UPDATE') AS events_update,
       has_table_privilege('ems_app_runtime', 'public.pcr_clinical_detail_events', 'DELETE') AS events_delete`,
  );
  assert.deepEqual(grants.rows[0], { details_delete: false, events_update: false, events_delete: false });
});
