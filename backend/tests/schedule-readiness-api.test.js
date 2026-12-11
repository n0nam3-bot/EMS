// Real HTTP/API regression coverage for scheduled unit and ALS credential readiness.
// This test resets public schema. TEST_DATABASE_URL must be an empty disposable DB.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "http";
import pg from "pg";
import { applyMigrations, ensureRuntimeRole } from "../migrate.js";

const ADMIN_URL = process.env.TEST_DATABASE_URL || "postgres://ems_app:dev_only_change_me@localhost:5432/ems_dispatch_test";
const RUNTIME_PASSWORD = "schedule_readiness_test_runtime_password";
const TENANT = "caaaaaaa-1111-4111-8111-111111111111";
const SUPERVISOR = "caaaaaaa-1111-4111-8111-000000000001";
const PARAMEDIC_USER = "caaaaaaa-1111-4111-8111-000000000002";
let server;
let base;
let admin;
let supervisorToken;
let paramedicId;
let unitId;
let alsCertificationTypeId;

async function call(method, route, body) {
  const response = await fetch(base + route, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${supervisorToken}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json().catch(() => null) };
}
const query = async (sql, values = []) => (await admin.query(sql, values)).rows;
const plusHours = (hours) => new Date(Date.now() + hours * 60 * 60 * 1000);
const shift = (startsAt) => ({ startsAt: startsAt.toISOString(), endsAt: new Date(startsAt.getTime() + 60 * 60 * 1000).toISOString() });
const dateOnly = (value) => value.toISOString().slice(0, 10);

before(async () => {
  admin = new pg.Client({ connectionString: ADMIN_URL });
  await admin.connect();
  // The hosted candidate workflow provides a disposable PostgreSQL 16 + PostGIS database.
  await admin.query("DROP SCHEMA public CASCADE");
  await admin.query("CREATE SCHEMA public");
  await applyMigrations(admin, "./migrations");
  await ensureRuntimeRole(admin, RUNTIME_PASSWORD);
  await admin.query(
    "INSERT INTO tenants (tenant_id, legal_name, display_name, regulatory_state, regulatory_region, encryption_key_ref) VALUES ($1,'Demo Readiness Agency','Demo Readiness Agency','NY','demo-region','demo-key-ref')",
    [TENANT],
  );
  await admin.query(
    "INSERT INTO protocol_sets (tenant_id, issuing_authority, version_label, effective_from) VALUES ($1,'DEMO AUTHORITY','test-v1',CURRENT_DATE)",
    [TENANT],
  );
  await admin.query(
    "INSERT INTO users (user_id, tenant_id, email, display_name, role) VALUES ($1,$2,'schedule-readiness-supervisor@example.test','Demo Readiness Supervisor','supervisor')",
    [SUPERVISOR, TENANT],
  );
  await admin.query(
    "INSERT INTO users (user_id, tenant_id, email, display_name, role) VALUES ($1,$2,'schedule-readiness-paramedic@example.test','Demo Readiness Paramedic','crew')",
    [PARAMEDIC_USER, TENANT],
  );
  paramedicId = (await admin.query(
    "INSERT INTO crew_members (tenant_id, user_id, first_name, last_name, field_level, can_drive) VALUES ($1,$2,'Demo','Paramedic','paramedic',TRUE) RETURNING crew_member_id",
    [TENANT, PARAMEDIC_USER],
  )).rows[0].crew_member_id;
  const vehicleId = (await admin.query(
    "INSERT INTO vehicles (tenant_id, unit_designation, capability_level) VALUES ($1,'Demo ALS 4','ALS') RETURNING vehicle_id",
    [TENANT],
  )).rows[0].vehicle_id;
  unitId = (await admin.query(
    "INSERT INTO units (tenant_id, vehicle_id, current_status) VALUES ($1,$2,'out_of_service') RETURNING unit_id",
    [TENANT, vehicleId],
  )).rows[0].unit_id;
  alsCertificationTypeId = (await admin.query(
    "INSERT INTO certification_types (tenant_id, code, label, required_for_capability) VALUES ($1,'DEMO-ALS','Demo ALS Certification','ALS') RETURNING certification_type_id",
    [TENANT],
  )).rows[0].certification_type_id;

  process.env.DATABASE_URL = ADMIN_URL.replace(/\/\/[^@]+@/, `//ems_app_runtime:${RUNTIME_PASSWORD}@`);
  process.env.SESSION_SECRET = "ems-schedule-readiness-test-session-secret-32-chars";
  process.env.VERCEL = "1";
  const { signSession } = await import("../backend_auth.js");
  supervisorToken = signSession({ userId: SUPERVISOR, tenantId: TENANT }).token;
  const { default: app } = await import("../server.js");
  server = http.createServer(app);
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, resolve);
  });
  base = `http://localhost:${server.address().port}/api`;
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await admin?.end();
});

test("ALS shifts require a credential valid on every scheduled occurrence date and edits revalidate", async () => {
  const firstStart = plusHours(48);
  const laterStart = plusHours(120);
  const first = shift(firstStart);
  const later = shift(laterStart);

  const missing = await call("POST", "/schedule", {
    crewMemberId: paramedicId, unitId, ...first,
  });
  assert.equal(missing.status, 409, JSON.stringify(missing.body));

  // A future-issued credential cannot authorize a shift before its issue date.
  const futureIssue = new Date(firstStart.getTime() + 86400000);
  const futureExpiry = new Date(firstStart.getTime() + 2 * 86400000);
  await admin.query(
    `INSERT INTO certifications (tenant_id, crew_member_id, certification_type_id, issuing_body, certificate_number, issued_on, expires_on)
     VALUES ($1,$2,$3,'Demo issuing authority','DEMO-ALS-FUTURE',$4,$5)`,
    [TENANT, paramedicId, alsCertificationTypeId, dateOnly(futureIssue), dateOnly(futureExpiry)],
  );
  const notYetValid = await call("POST", "/schedule", { crewMemberId: paramedicId, unitId, ...first });
  assert.equal(notYetValid.status, 409, JSON.stringify(notYetValid.body));
  // The credential covers the first occurrence but expires before the second.
  const issuedOn = new Date(firstStart.getTime() - 10 * 86400000);
  await admin.query(
    `INSERT INTO certifications (tenant_id, crew_member_id, certification_type_id, issuing_body, certificate_number, issued_on, expires_on)
     VALUES ($1,$2,$3,'Demo issuing authority','DEMO-ALS-001',$4,$5)`,
    [TENANT, paramedicId, alsCertificationTypeId, dateOnly(issuedOn), dateOnly(firstStart)],
  );

  const batch = await call("POST", "/schedule", {
    crewMemberId: paramedicId, unitId, occurrences: [first, later],
  });
  assert.equal(batch.status, 409, JSON.stringify(batch.body));
  const afterRejectedBatch = Number((await query("SELECT count(*) AS n FROM shifts WHERE crew_member_id = $1", [paramedicId]))[0].n);
  assert.equal(afterRejectedBatch, 0, "a later invalid occurrence must roll back the earlier valid occurrence");

  // An out-of-service but non-retired unit remains schedulable; readiness is handled by OPS.
  const created = await call("POST", "/schedule", { crewMemberId: paramedicId, unitId, ...first });
  assert.equal(created.status, 201, JSON.stringify(created.body));
  const shiftId = created.body.shiftIds[0];

  const invalidEdit = await call("PATCH", `/schedule/${shiftId}`, {
    startsAt: later.startsAt, endsAt: later.endsAt,
  });
  assert.equal(invalidEdit.status, 409, JSON.stringify(invalidEdit.body));
  const saved = (await query("SELECT starts_at FROM shifts WHERE shift_id = $1", [shiftId]))[0];
  assert.equal(new Date(saved.starts_at).toISOString(), new Date(first.startsAt).toISOString());

  await admin.query("UPDATE units SET retired_at = now(), current_status = 'out_of_service' WHERE unit_id = $1", [unitId]);
  const retiredCreate = await call("POST", "/schedule", { crewMemberId: paramedicId, unitId, ...first });
  assert.equal(retiredCreate.status, 404, JSON.stringify(retiredCreate.body));
  const retiredEdit = await call("PATCH", `/schedule/${shiftId}`, { unitId });
  assert.equal(retiredEdit.status, 404, JSON.stringify(retiredEdit.body));
});
