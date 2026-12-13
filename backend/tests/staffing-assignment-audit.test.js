// Staffing assignment and schedule writes must produce actor-attributed,
// tenant-scoped, metadata-only entries in the existing hash-chained audit log.
// This test drops public schema: TEST_DATABASE_URL must be disposable PostGIS,
// never production or a database containing valuable data.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import pg from "pg";
import { applyMigrations, ensureRuntimeRole } from "../migrate.js";
import { UPGRADE_STAFFING_AUDIT_SQL } from "../scripts/upgrade_staffing_audit.js";

const ADMIN_URL = process.env.TEST_DATABASE_URL || "postgres://ems_app:dev_only_change_me@localhost:5432/ems_dispatch_test";
const RUNTIME_PASSWORD = "test_runtime_password";
const TENANT = "aaaaaaaa-1111-4111-8111-111111111111";
const ACTOR = "aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa";
const CREW = "aaaaaaaa-1111-4111-8111-000000000003";
let admin;
let unitId;
let crewMemberId;

before(async () => {
  admin = new pg.Client({ connectionString: ADMIN_URL });
  await admin.connect();
  await admin.query("DROP SCHEMA public CASCADE");
  await admin.query("CREATE SCHEMA public");
  await applyMigrations(admin, "./migrations");
  await ensureRuntimeRole(admin, RUNTIME_PASSWORD);

  await admin.query(
    "INSERT INTO tenants (tenant_id, legal_name, display_name, regulatory_state, regulatory_region, encryption_key_ref) VALUES ($1,'Audit Fixture Agency','Audit Fixture Agency','NY','demo-region','demo-key-ref')",
    [TENANT],
  );
  await admin.query(
    "INSERT INTO users (user_id, tenant_id, email, display_name, role) VALUES ($1,$2,'audit-supervisor@example.test','Demo Audit Supervisor','supervisor')",
    [ACTOR, TENANT],
  );
  const crew = await admin.query(
    "INSERT INTO crew_members (crew_member_id, tenant_id, user_id, first_name, last_name, field_level, can_drive) VALUES ($1,$2,$3,'Demo','Driver','emt',TRUE) RETURNING crew_member_id",
    [CREW, TENANT, ACTOR],
  );
  crewMemberId = crew.rows[0].crew_member_id;
  const vehicle = await admin.query(
    "INSERT INTO vehicles (tenant_id, unit_designation, capability_level) VALUES ($1,'Audit Unit 1','BLS') RETURNING vehicle_id",
    [TENANT],
  );
  const unit = await admin.query(
    "INSERT INTO units (tenant_id, vehicle_id, current_status) VALUES ($1,$2,'out_of_service') RETURNING unit_id",
    [TENANT, vehicle.rows[0].vehicle_id],
  );
  unitId = unit.rows[0].unit_id;

  // The normal migration path already installed these triggers. Re-run twice
  // to prove that retrying the release does not create duplicate triggers.
  await admin.query(UPGRADE_STAFFING_AUDIT_SQL);
  await admin.query(UPGRADE_STAFFING_AUDIT_SQL);
});

after(async () => {
  await admin?.end();
});

test("current crew assignments and scheduled shifts are audited exactly once with metadata only", async () => {
  const triggers = await admin.query(`
    SELECT c.relname AS table_name, count(*)::int AS trigger_count
    FROM pg_trigger t
    JOIN pg_class c ON c.oid = t.tgrelid
    WHERE NOT t.tgisinternal
      AND t.tgname IN ('trg_audit_unit_crew_assignments', 'trg_audit_shifts')
    GROUP BY c.relname
    ORDER BY c.relname
  `);
  assert.deepEqual(triggers.rows, [
    { table_name: "shifts", trigger_count: 1 },
    { table_name: "unit_crew_assignments", trigger_count: 1 },
  ]);

  let assignmentId;
  let shiftId;
  const fakeNote = "INVENTED-TEST-NOTE-MUST-NOT-ENTER-AUDIT";
  await admin.query("BEGIN");
  try {
    await admin.query(
      "SELECT set_config('app.current_tenant_id',$1,true), set_config('app.current_user_id',$2,true)",
      [TENANT, ACTOR],
    );
    const assignment = await admin.query(
      "INSERT INTO unit_crew_assignments (tenant_id, unit_id, crew_member_id, seat_role) VALUES ($1,$2,$3,'driver') RETURNING assignment_id",
      [TENANT, unitId, crewMemberId],
    );
    assignmentId = assignment.rows[0].assignment_id;
    await admin.query("UPDATE unit_crew_assignments SET assigned_to = now() WHERE assignment_id = $1", [assignmentId]);
    await admin.query("DELETE FROM unit_crew_assignments WHERE assignment_id = $1", [assignmentId]);

    const shift = await admin.query(
      "INSERT INTO shifts (tenant_id, crew_member_id, unit_id, seat_role, starts_at, ends_at, notes, created_by) VALUES ($1,$2,$3,'driver',now() + interval '1 hour',now() + interval '2 hours',$4,$5) RETURNING shift_id",
      [TENANT, crewMemberId, unitId, fakeNote, ACTOR],
    );
    shiftId = shift.rows[0].shift_id;
    await admin.query("UPDATE shifts SET seat_role = 'non_driver' WHERE shift_id = $1", [shiftId]);
    await admin.query("DELETE FROM shifts WHERE shift_id = $1", [shiftId]);
    await admin.query("COMMIT");
  } catch (error) {
    await admin.query("ROLLBACK");
    throw error;
  }

  const events = await admin.query(
    `SELECT tenant_id, actor_user_id, action, table_name, record_id, detail
       FROM audit_log
      WHERE record_id = ANY($1::uuid[])
      ORDER BY audit_id`,
    [[assignmentId, shiftId]],
  );
  assert.equal(events.rows.length, 6, "each INSERT, UPDATE and DELETE must create one audit event");
  assert.deepEqual(events.rows.map((row) => [row.table_name, row.action]), [
    ["unit_crew_assignments", "insert"],
    ["unit_crew_assignments", "update"],
    ["unit_crew_assignments", "delete"],
    ["shifts", "insert"],
    ["shifts", "update"],
    ["shifts", "delete"],
  ]);
  for (const event of events.rows) {
    assert.equal(event.tenant_id, TENANT);
    assert.equal(event.actor_user_id, ACTOR);
  }
  assert.deepEqual(events.rows[0].detail, {});
  assert.deepEqual(events.rows[1].detail, { changed: ["assigned_to"] });
  assert.deepEqual(events.rows[2].detail, {});
  assert.deepEqual(events.rows[3].detail, {});
  assert.deepEqual(events.rows[4].detail, { changed: ["seat_role"] });
  assert.deepEqual(events.rows[5].detail, {});
  assert.equal(JSON.stringify(events.rows).includes(fakeNote), false, "free-text shift notes must never be copied into audit detail");

  const chain = await admin.query("SELECT * FROM audit_chain_verify($1)", [TENANT]);
  assert.deepEqual(chain.rows, [], "all tenant audit entries must remain hash-chain verifiable");
});
