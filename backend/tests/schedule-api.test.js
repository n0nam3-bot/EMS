// Scheduling regression coverage through the real HTTP API and a disposable PostgreSQL/PostGIS DB.
// This file may DROP public schema; TEST_DATABASE_URL must never point at production or valuable data.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "http";
import pg from "pg";
import { applyMigrations, ensureRuntimeRole } from "../migrate.js";

const ADMIN_URL = process.env.TEST_DATABASE_URL || "postgres://ems_app:dev_only_change_me@localhost:5432/ems_dispatch_test";
const RUNTIME_PASSWORD = "test_runtime_password";
const TA = "aaaaaaaa-1111-4111-8111-111111111111";
const TB = "bbbbbbbb-2222-4222-8222-222222222222";
const SUP = "aaaaaaaa-1111-4111-8111-00000000a001";
const DISP = "aaaaaaaa-1111-4111-8111-00000000a002";
const CREW_DRIVER = "aaaaaaaa-1111-4111-8111-00000000a003";
const CREW_NO_DRIVER = "aaaaaaaa-1111-4111-8111-00000000a004";
const CREW_OFFICE = "aaaaaaaa-1111-4111-8111-00000000a005";
const SUP_B = "bbbbbbbb-2222-4222-8222-00000000b001";
const CREW_B = "bbbbbbbb-2222-4222-8222-00000000b002";

let server;
let base;
let admin;
let signSession;
const tokens = {};
// A crew member is a separate database entity from its linked login user.
// Keep both identifiers distinct so API requests use crew_member_id while JWTs use user_id.
const crewMemberIdsByUserId = new Map();
const crewMemberIdFor = (userId) => {
  const crewMemberId = crewMemberIdsByUserId.get(userId);
  assert.ok(crewMemberId, `No crew_member_id fixture registered for user ${userId}`);
  return crewMemberId;
};

async function call(method, route, body, token) {
  const response = await fetch(base + route, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return {
    status: response.status,
    body: await response.json().catch(() => null),
  };
}

const query = async (sql, values = []) => (await admin.query(sql, values)).rows;
const atHours = (hoursFromNow) => new Date(Date.now() + hoursFromNow * 60 * 60 * 1000).toISOString();
const intervalAt = (startHour, durationHours = 1) => ({
  startsAt: atHours(startHour),
  endsAt: atHours(startHour + durationHours),
});

async function newUnit(designation, tenantId = TA) {
  const vehicle = (await query(
    "INSERT INTO vehicles (tenant_id, unit_designation, capability_level) VALUES ($1, $2, 'BLS') RETURNING vehicle_id",
    [tenantId, designation],
  ))[0];
  return (await query(
    "INSERT INTO units (tenant_id, vehicle_id, current_status) VALUES ($1, $2, 'out_of_service') RETURNING unit_id",
    [tenantId, vehicle.vehicle_id],
  ))[0].unit_id;
}

async function addShift(crewMemberId, startsAt, endsAt, token, extra = {}) {
  const response = await call("POST", "/schedule", {
    crewMemberId,
    startsAt,
    endsAt,
    ...extra,
  }, token);
  assert.equal(response.status, 201, `Could not create shift: ${JSON.stringify(response.body)}`);
  return response.body.shiftIds[0];
}

before(async () => {
  admin = new pg.Client({ connectionString: ADMIN_URL });
  await admin.connect();
  // The CI runner supplies a disposable PostGIS database. Never point this test at a live database.
  await admin.query("DROP SCHEMA public CASCADE");
  await admin.query("CREATE SCHEMA public");
  await applyMigrations(admin, "./migrations");
  await ensureRuntimeRole(admin, RUNTIME_PASSWORD);

  for (const [tenantId, label] of [[TA, "Demo Agency A"], [TB, "Demo Agency B"]]) {
    await admin.query(
      "INSERT INTO tenants (tenant_id, legal_name, display_name, regulatory_state, regulatory_region, encryption_key_ref) VALUES ($1,$2,$2,'NY','demo-region','demo-key-ref')",
      [tenantId, label],
    );
    await admin.query(
      "INSERT INTO protocol_sets (tenant_id, issuing_authority, version_label, effective_from) VALUES ($1,'DEMO AUTHORITY','test-v1',CURRENT_DATE)",
      [tenantId],
    );
  }

  const users = [
    [SUP, TA, "schedule-supervisor-a@example.test", "Demo Supervisor A", "supervisor"],
    [DISP, TA, "schedule-dispatcher-a@example.test", "Demo Dispatcher A", "dispatcher"],
    [CREW_DRIVER, TA, "schedule-driver-a@example.test", "Avery Driver", "crew"],
    [CREW_NO_DRIVER, TA, "schedule-nondriver-a@example.test", "Casey Partner", "crew"],
    [CREW_OFFICE, TA, "schedule-office-a@example.test", "Morgan Office", "read_only_auditor"],
    [SUP_B, TB, "schedule-supervisor-b@example.test", "Demo Supervisor B", "supervisor"],
    [CREW_B, TB, "schedule-crew-b@example.test", "Taylor Crew B", "crew"],
  ];
  for (const [userId, tenantId, email, displayName, role] of users) {
    await admin.query(
      "INSERT INTO users (user_id, tenant_id, email, display_name, role) VALUES ($1,$2,$3,$4,$5)",
      [userId, tenantId, email, displayName, role],
    );
  }

  const crew = [
    [TA, CREW_DRIVER, "Avery", "Driver", "emt", true],
    [TA, CREW_NO_DRIVER, "Casey", "Partner", "emt", false],
    [TA, CREW_OFFICE, "Morgan", "Office", null, false],
    [TB, CREW_B, "Taylor", "Crew", "emt", true],
  ];
  for (const [tenantId, userId, first, last, level, canDrive] of crew) {
    const result = await admin.query(
      "INSERT INTO crew_members (tenant_id, user_id, first_name, last_name, field_level, can_drive) VALUES ($1,$2,$3,$4,$5,$6) RETURNING crew_member_id",
      [tenantId, userId, first, last, level, canDrive],
    );
    crewMemberIdsByUserId.set(userId, result.rows[0].crew_member_id);
  }

  process.env.DATABASE_URL = ADMIN_URL.replace(/\/\/[^@]+@/, `//ems_app_runtime:${RUNTIME_PASSWORD}@`);
  process.env.SESSION_SECRET = "ems-schedule-test-session-secret-32-chars-minimum";
  process.env.VERCEL = "1";
  ({ signSession } = await import("../backend_auth.js"));
  const { default: app } = await import("../server.js");
  server = http.createServer(app);
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, resolve);
  });
  base = `http://localhost:${server.address().port}/api`;
  tokens.supervisor = signSession({ userId: SUP, tenantId: TA }).token;
  tokens.dispatcher = signSession({ userId: DISP, tenantId: TA }).token;
  tokens.crewDriver = signSession({ userId: CREW_DRIVER, tenantId: TA }).token;
  tokens.supervisorB = signSession({ userId: SUP_B, tenantId: TB }).token;
  tokens.office = signSession({ userId: CREW_OFFICE, tenantId: TA }).token;
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await admin?.end();
});

test("schedule reads require a staffing role and enforce valid bounded ranges and tenant isolation", async () => {
  const from = atHours(1);
  const to = atHours(12);
  assert.equal((await call("GET", `/schedule?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`)).status, 401);
  assert.equal((await call("GET", `/schedule?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, undefined, tokens.crewDriver)).status, 403);
  assert.equal((await call("GET", `/schedule?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, undefined, tokens.office)).status, 403);
  assert.equal((await call("POST", "/schedule", { crewMemberId: crewMemberIdFor(CREW_DRIVER), ...intervalAt(90) }, tokens.office)).status, 403);
  assert.equal((await call("GET", `/schedule?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, undefined, tokens.dispatcher)).status, 200);
  assert.equal((await call("GET", `/schedule?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, undefined, tokens.supervisor)).status, 200);
  assert.equal((await call("GET", `/schedule?from=${encodeURIComponent(to)}&to=${encodeURIComponent(from)}`, undefined, tokens.supervisor)).status, 400);
  assert.equal((await call("GET", `/schedule?from=${encodeURIComponent(from)}&to=${encodeURIComponent(atHours(36 * 24))}`, undefined, tokens.supervisor)).status, 400);
  assert.equal((await call("GET", `/schedule?to=${encodeURIComponent(to)}`, undefined, tokens.supervisor)).status, 400);
});

test("schedule creation validates field and driver eligibility, supports multiple occurrences, and rolls back an overlapping batch", async () => {
  const unitA = await newUnit("Schedule Test Unit A");
  const unitB = await newUnit("Schedule Test Unit B", TB);
  const startA = intervalAt(3);
  const secondA = intervalAt(28);

  assert.equal((await call("POST", "/schedule", { crewMemberId: "not-a-uuid", ...startA }, tokens.supervisor)).status, 400);
  assert.equal((await call("POST", "/schedule", { crewMemberId: crewMemberIdFor(CREW_OFFICE), ...startA }, tokens.supervisor)).status, 409);
  assert.equal((await call("POST", "/schedule", { crewMemberId: crewMemberIdFor(CREW_NO_DRIVER), ...startA, seatRole: "driver" }, tokens.supervisor)).status, 409);
  assert.equal((await call("POST", "/schedule", { crewMemberId: crewMemberIdFor(CREW_DRIVER), startsAt: atHours(4), endsAt: atHours(29) }, tokens.supervisor)).status, 400);
  assert.equal((await call("POST", "/schedule", { crewMemberId: crewMemberIdFor(CREW_DRIVER), startsAt: atHours(5), endsAt: atHours(4) }, tokens.supervisor)).status, 400);
  assert.equal((await call("POST", "/schedule", { crewMemberId: crewMemberIdFor(CREW_DRIVER), unitId: unitB, ...startA }, tokens.supervisor)).status, 404, "tenant A cannot schedule into tenant B units");

  const created = await call("POST", "/schedule", {
    crewMemberId: crewMemberIdFor(CREW_DRIVER),
    unitId: unitA,
    seatRole: "non_driver",
    notes: "Invented scheduling fixture",
    occurrences: [startA, secondA],
  }, tokens.supervisor);
  assert.equal(created.status, 201, JSON.stringify(created.body));
  assert.equal(created.body.created, 2);
  assert.equal(created.body.shiftIds.length, 2);

  const list = await call("GET", `/schedule?from=${encodeURIComponent(atHours(0))}&to=${encodeURIComponent(atHours(31 * 24))}`, undefined, tokens.supervisor);
  assert.equal(list.status, 200);
  assert.equal(list.body.filter((row) => created.body.shiftIds.includes(row.shift_id)).length, 2);

  const own = await call("GET", "/schedule/mine", undefined, tokens.crewDriver);
  assert.equal(own.status, 200);
  assert.equal(own.body.length, 2);
  assert.ok(own.body.every((row) => row.crew_member_id));

  // A valid first occurrence must not remain committed when a later occurrence conflicts.
  const batchConflict = await call("POST", "/schedule", {
    crewMemberId: crewMemberIdFor(CREW_DRIVER),
    occurrences: [intervalAt(50), { startsAt: atHours(3.5), endsAt: atHours(4.5) }],
  }, tokens.supervisor);
  assert.equal(batchConflict.status, 409);
  const countAfterRollback = Number((await query("SELECT count(*) AS n FROM shifts WHERE crew_member_id = $1", [crewMemberIdFor(CREW_DRIVER)]))[0].n);
  assert.equal(countAfterRollback, 2, "the multi-occurrence request must be all-or-nothing");

  const tenantBShift = await addShift(crewMemberIdFor(CREW_B), atHours(6), atHours(7), tokens.supervisorB);
  assert.ok(tenantBShift);
  const bList = await call("GET", `/schedule?from=${encodeURIComponent(atHours(0))}&to=${encodeURIComponent(atHours(10))}`, undefined, tokens.supervisorB);
  assert.equal(bList.status, 200);
  assert.equal(bList.body.length, 1);
  const aList = await call("GET", `/schedule?from=${encodeURIComponent(atHours(0))}&to=${encodeURIComponent(atHours(10))}`, undefined, tokens.supervisor);
  assert.equal(aList.status, 200);
  assert.equal(aList.body.some((row) => row.crew_member_id === crewMemberIdFor(CREW_B)), false, "tenant A must not see tenant B scheduling rows");
});

test("schedule updates and deletion preserve overlap, eligibility, and tenant boundaries", async () => {
  const first = await addShift(crewMemberIdFor(CREW_NO_DRIVER), atHours(72), atHours(73), tokens.supervisor);
  const second = await addShift(crewMemberIdFor(CREW_NO_DRIVER), atHours(76), atHours(77), tokens.supervisor);

  assert.equal((await call("PATCH", "/schedule/not-a-uuid", { notes: "invalid" }, tokens.supervisor)).status, 400);
  assert.equal((await call("DELETE", "/schedule/not-a-uuid", undefined, tokens.supervisor)).status, 400);
  assert.equal((await call("PATCH", `/schedule/${second}`, { startsAt: atHours(72.5), endsAt: atHours(73.5) }, tokens.supervisor)).status, 409);
  assert.equal((await call("PATCH", `/schedule/${second}`, { seatRole: "driver" }, tokens.supervisor)).status, 409);

  const updated = await call("PATCH", `/schedule/${second}`, {
    startsAt: atHours(78),
    endsAt: atHours(79),
    notes: "Updated invented fixture",
  }, tokens.supervisor);
  assert.equal(updated.status, 200, JSON.stringify(updated.body));

  assert.equal((await call("PATCH", `/schedule/${first}`, { notes: "cross-tenant attempt" }, tokens.supervisorB)).status, 404);
  assert.equal((await call("DELETE", `/schedule/${first}`, undefined, tokens.supervisorB)).status, 404);
  assert.equal((await call("DELETE", `/schedule/${first}`, undefined, tokens.supervisor)).status, 200);
  assert.equal((await call("DELETE", `/schedule/${first}`, undefined, tokens.supervisor)).status, 404);
});

test("Crew units as scheduled dry-run respects driving eligibility before applying the plan", async () => {
  const unitId = await newUnit("Schedule Apply Unit");
  await addShift(crewMemberIdFor(CREW_DRIVER), atHours(-0.08), atHours(1), tokens.supervisor, { unitId });
  await addShift(crewMemberIdFor(CREW_NO_DRIVER), atHours(-0.08), atHours(1), tokens.supervisor, { unitId });

  assert.equal((await call("POST", "/schedule/apply", { dryRun: true }, tokens.crewDriver)).status, 403);
  assert.equal((await call("POST", "/schedule/apply", { dryRun: true }, tokens.dispatcher)).status, 200);
  const dryRun = await call("POST", "/schedule/apply", { dryRun: true }, tokens.supervisor);
  assert.equal(dryRun.status, 200, JSON.stringify(dryRun.body));
  assert.equal(dryRun.body.dryRun, true);
  assert.equal(dryRun.body.place.length, 2);
  const driverPlan = dryRun.body.place.find((item) => item.crewMemberId === crewMemberIdFor(CREW_DRIVER));
  const partnerPlan = dryRun.body.place.find((item) => item.crewMemberId === crewMemberIdFor(CREW_NO_DRIVER));
  assert.equal(driverPlan?.seat, "driver", "an explicitly eligible employee may be selected as driver");
  assert.equal(partnerPlan?.seat, "non_driver", "clinical field level must not imply driving permission");

  const applied = await call("POST", "/schedule/apply", { dryRun: false }, tokens.supervisor);
  assert.equal(applied.status, 200, JSON.stringify(applied.body));
  assert.equal(applied.body.placed, 2);
  assert.equal(applied.body.removed, 0);
  assert.deepEqual(applied.body.skipped, []);

  const assigned = await query(
    "SELECT crew_member_id, seat_role FROM unit_crew_assignments WHERE unit_id = $1 AND assigned_to IS NULL ORDER BY seat_role",
    [unitId],
  );
  assert.deepEqual(assigned.map((row) => [row.crew_member_id, row.seat_role]).sort(), [
    [crewMemberIdFor(CREW_DRIVER), "driver"],
    [crewMemberIdFor(CREW_NO_DRIVER), "non_driver"],
  ].sort());
  const status = (await query("SELECT current_status FROM units WHERE unit_id = $1", [unitId]))[0].current_status;
  assert.equal(status, "available", "the unit becomes available only after its driver and clinical crew are assigned");
});
