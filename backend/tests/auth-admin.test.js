// Sign-in (two steps), accounts and roles, staffing, the chart lifecycle with
// QA/QI, unit checks, and the platform administrator, all through the real HTTP
// API against a real database, plus the property that matters most: one
// company's people can't see or change another company's records.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "http";
import pg from "pg";
import { applyMigrations, ensureRuntimeRole } from "../migrate.js";
import { hashPassword } from "../backend_passwords.js";
import { UPGRADE_SQL } from "../scripts/upgrade.js";
import { hotp, base32Decode, stepAt } from "../backend_mfa.js";

const ADMIN_URL = process.env.TEST_DATABASE_URL || "postgres://ems_app:dev_only_change_me@localhost:5432/ems_dispatch_test";
const RUNTIME_PASSWORD = "test_runtime_password";
const TA = "aaaaaaaa-1111-4111-8111-111111111111", TB = "bbbbbbbb-2222-4222-8222-222222222222";
const UA = "aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa", UB = "bbbbbbbb-2222-4222-8222-bbbbbbbbbbbb";
const PW = "correct-horse-battery";

// A code works once and the server remembers the last step used, so a test that signs
// in repeatedly moves the clock forward (for server and test alike) instead of waiting.
const realNow = Date.now.bind(Date);
let skewMs = 0;
Date.now = () => realNow() + skewMs;
const advance = () => { skewMs += 61_000; };
const codeFor = (secret) => hotp(base32Decode(secret), stepAt(Date.now()));

let server, base, admin;
const secrets = new Map();   // email -> authenticator secret
const sessions = new Map();  // email -> token

async function call(method, path, body, token) {
  const r = await fetch(base + path, { method, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, body: await r.json().catch(() => null) };
}
// Full sign-in: password, then (first time) set up the authenticator, or (after) enter a code.
async function signIn(email, password = PW) {
  const first = await call("POST", "/auth/login", { email, password });
  if (first.status !== 200) return first;
  advance();
  if (first.body.step === "mfa_setup") {
    const setup = await call("POST", "/auth/mfa/setup", { challenge: first.body.challenge });
    secrets.set(email, setup.body.secret);
    return call("POST", "/auth/mfa/enable", { challenge: first.body.challenge, code: codeFor(setup.body.secret) });
  }
  return call("POST", "/auth/mfa/verify", { challenge: first.body.challenge, code: codeFor(secrets.get(email)) });
}
async function tokenFor(email) {
  if (!sessions.has(email)) { const r = await signIn(email); assert.equal(r.status, 200, `sign-in for ${email}: ${JSON.stringify(r.body)}`); sessions.set(email, r.body.token); }
  return sessions.get(email);
}
const q = async (sql, params) => (await admin.query(sql, params)).rows;

before(async () => {
  admin = new pg.Client({ connectionString: ADMIN_URL });
  await admin.connect();
  await admin.query("DROP SCHEMA public CASCADE");
  await admin.query("CREATE SCHEMA public");
  await applyMigrations(admin, "./migrations");
  await ensureRuntimeRole(admin, RUNTIME_PASSWORD);
  const hash = await hashPassword(PW);
  for (const [t, u, name, email] of [[TA, UA, "Company A", "boss@a.test"], [TB, UB, "Company B", "boss@b.test"]]) {
    await admin.query("INSERT INTO tenants (tenant_id, legal_name, display_name, regulatory_state, regulatory_region, encryption_key_ref) VALUES ($1,$2,$2,'NY','x','k')", [t, name]);
    await admin.query("INSERT INTO protocol_sets (tenant_id, issuing_authority, version_label, effective_from) VALUES ($1,'REMAC','v1',CURRENT_DATE)", [t]);
    await admin.query("SELECT seed_tenant_defaults($1)", [t]);
    await admin.query("INSERT INTO users (user_id, tenant_id, email, display_name, role, extra_roles, password_hash) VALUES ($1,$2,$3,'Boss','supervisor','{}',$4)", [u, t, email, hash]);
    await admin.query("INSERT INTO crew_members (tenant_id, user_id, first_name, last_name) VALUES ($1,$2,'Boss','-')", [t, u]);
  }
  await admin.query("INSERT INTO platform_admins (email, display_name, password_hash) VALUES ('root@platform.test', 'Root', $1)", [await hashPassword("platform-password-123")]);

  process.env.DATABASE_URL = ADMIN_URL.replace(/\/\/[^@]+@/, `//ems_app_runtime:${RUNTIME_PASSWORD}@`);
  process.env.SESSION_SECRET = "test-secret-test-secret-test-secret-12345";
  process.env.VERCEL = "1"; // import the app without it listening or exiting
  const { default: app } = await import("../server.js");
  server = http.createServer(app).listen(0);
  base = `http://localhost:${server.address().port}/api`;
});
after(async () => { server?.close(); await admin?.end(); Date.now = realNow; });

// ---------------------------------------------------------------------------------
test("sign-in is two steps: the password alone never yields a session, a code is needed, and a code works once", async () => {
  const wrong = await call("POST", "/auth/login", { email: "boss@a.test", password: "nope-nope-nope" });
  const unknown = await call("POST", "/auth/login", { email: "nobody@a.test", password: "nope-nope-nope" });
  assert.equal(wrong.status, 401);
  assert.deepEqual(wrong.body, unknown.body, "same words whether or not the account exists");

  const first = await call("POST", "/auth/login", { email: "BOSS@a.test", password: PW });
  assert.equal(first.body.step, "mfa_setup", "no authenticator yet: set one up, don't just let them in");
  assert.equal(first.body.token, undefined);
  assert.equal((await call("GET", "/units", null, first.body.challenge)).status, 401, "the password-step pass is not a session");

  const setup = await call("POST", "/auth/mfa/setup", { challenge: first.body.challenge });
  assert.match(setup.body.otpauthUrl, /^otpauth:\/\/totp\//);
  assert.match(setup.body.secret, /^[A-Z2-7]{32}$/);
  const stored = (await q("SELECT totp_secret_enc FROM users WHERE user_id = $1", [UA]))[0].totp_secret_enc;
  assert.ok(stored && !stored.includes(setup.body.secret), "the authenticator secret is stored encrypted, never in the clear");
  advance();
  assert.equal((await call("POST", "/auth/mfa/enable", { challenge: first.body.challenge, code: "000000" })).status, 401);
  const done = await call("POST", "/auth/mfa/enable", { challenge: first.body.challenge, code: codeFor(setup.body.secret) });
  assert.equal(done.status, 200);
  assert.equal(done.body.recoveryCodes.length, 8);
  assert.equal(done.body.agency, "Company A");
  secrets.set("boss@a.test", setup.body.secret);

  advance();
  const again = await call("POST", "/auth/login", { email: "boss@a.test", password: PW });
  assert.equal(again.body.step, "mfa");
  assert.equal((await call("POST", "/auth/mfa/verify", { challenge: again.body.challenge, code: "123456" })).status, 401);
  const code = codeFor(setup.body.secret);
  assert.equal((await call("POST", "/auth/mfa/verify", { challenge: again.body.challenge, code })).status, 200);
  const again2 = await call("POST", "/auth/login", { email: "boss@a.test", password: PW });
  assert.equal((await call("POST", "/auth/mfa/verify", { challenge: again2.body.challenge, code })).status, 401, "the same code can't be used twice");

  // a recovery code covers a lost phone, once
  const viaRecovery = await call("POST", "/auth/mfa/verify", { challenge: again2.body.challenge, code: done.body.recoveryCodes[0] });
  assert.equal(viaRecovery.status, 200);
  const again3 = await call("POST", "/auth/login", { email: "boss@a.test", password: PW });
  assert.equal((await call("POST", "/auth/mfa/verify", { challenge: again3.body.challenge, code: done.body.recoveryCodes[0] })).status, 401, "a recovery code is single-use");
});

test("company A's admin sees and changes only company A's people, calls and checklists", async () => {
  const a = await tokenFor("boss@a.test"), b = await tokenFor("boss@b.test");
  assert.deepEqual((await call("GET", "/users", null, a)).body.map((u) => u.email), ["boss@a.test"]);
  assert.deepEqual((await call("GET", "/users", null, b)).body.map((u) => u.email), ["boss@b.test"]);
  assert.equal((await call("PATCH", `/users/${UB}`, { roles: ["dispatcher"] }, a)).status, 404, "another company's user looks like it doesn't exist");
  const inc = await call("POST", "/incidents", { incidentType: "emergency_911", priority: "critical", sceneAddress: "1 A Street" }, a);
  assert.equal(inc.status, 201);
  assert.equal((await call("GET", "/incidents", null, b)).body.length, 0);
  assert.equal((await call("PATCH", `/incidents/${inc.body.incident_id}`, { notes: "hijack" }, b)).status, 404);
  const itemsA = (await call("GET", "/checklist", null, a)).body, itemsB = (await call("GET", "/checklist", null, b)).body;
  assert.ok(itemsA.length > 0 && itemsA.every((i) => i.tenant_id === TA) && itemsB.every((i) => i.tenant_id === TB));
});

test("a person can hold several roles; anyone who works a unit needs a field level; office staff can be put on a unit only if they have one", async () => {
  const a = await tokenFor("boss@a.test");
  const make = (body) => call("POST", "/users", { password: PW, ...body }, a);
  assert.equal((await make({ email: "x@a.test", displayName: "No Level", roles: ["crew"] })).status, 400, "crew needs a field level");
  assert.equal((await make({ email: "x@a.test", displayName: "No Roles", roles: [] })).status, 400);
  assert.equal((await make({ email: "x@a.test", displayName: "Bad Level", roles: ["crew"], fieldLevel: "wizard" })).status, 400);
  const office = await make({ email: "disp@a.test", displayName: "Dana Dispatcher", roles: ["dispatcher"] });
  assert.equal(office.status, 201);
  assert.equal(office.body.field_level, null);
  const both = await make({ email: "robin@a.test", displayName: "Robin Both", roles: ["dispatcher", "supervisor"], fieldLevel: "emt" });
  assert.deepEqual([...both.body.roles].sort(), ["crew", "dispatcher", "supervisor"], "a field level adds the crew role");
  const me = await call("GET", "/auth/me", null, await tokenFor("robin@a.test"));
  assert.equal(me.body.user.fieldLevel, "emt");
  assert.ok(me.body.user.roles.includes("dispatcher") && me.body.user.roles.includes("crew"));
  const unit = (await call("POST", "/units", { designation: "Rig 9", capabilityLevel: "BLS" }, a)).body;
  const nonField = await call("PUT", `/crew/${office.body.crew_member_id}/unit`, { unitId: unit.unit_id, seatRole: "driver" }, a);
  assert.equal(nonField.status, 409, "a dispatcher with no field level can't be put on a unit");
  assert.equal((await call("PATCH", `/users/${UA}`, { roles: ["dispatcher"] }, a)).status, 400, "can't change your own roles");
  const lone = await call("PATCH", `/users/${office.body.user_id}`, { roles: ["dispatcher", "qa_qi"] }, a);
  assert.deepEqual([...lone.body.roles].sort(), ["dispatcher", "qa_qi"]);
});

// ---- the main flow: a crew works a call, charts it, QA reviews it -------------------------
const ctx = {};
test("staffing: an ALS unit needs a paramedic to go in service, and Driver eligibility is independent of clinical level", async () => {
  const a = await tokenFor("boss@a.test");
  const person = async (key, email, name, body) => {
    const r = await call("POST", "/users", { email, displayName: name, password: PW, ...body }, a);
    assert.equal(r.status, 201, JSON.stringify(r.body));
    ctx[key] = r.body;
  };
  await person("medic", "medic@a.test", "Pat Medic", { roles: ["qa_qi"], fieldLevel: "paramedic", canDrive: true });   // also does QA/QI, so can't review their own charts
  await person("emt", "emt@a.test", "Eli Emt", { roles: ["crew"], fieldLevel: "emt", canDrive: true });
  await person("emt2", "emt2@a.test", "Eve Emt", { roles: ["crew"], fieldLevel: "emt", canDrive: true });
  await person("mvo", "mvo@a.test", "Dan Driver", { roles: ["crew"], fieldLevel: "mvo", canDrive: true });
  await person("qa", "qa@a.test", "Quinn Qa", { roles: ["qa_qi"] });

  ctx.als = (await call("POST", "/units", { designation: "Medic 1", capabilityLevel: "ALS" }, a)).body;
  const put = (who, unit, seat) => call("PUT", `/crew/${ctx[who].crew_member_id}/unit`, { unitId: ctx[unit].unit_id, seatRole: seat }, a);
  const status = async () => (await call("GET", "/units", null, a)).body.find((u) => u.unit_designation === "Medic 1").current_status;

  const drv = await put("mvo", "als", "driver");
  assert.equal(drv.status, 200);
  assert.match(drv.body.warning, /paramedic/i);
  assert.equal(await status(), "out_of_service", "crewed but no paramedic yet");
  assert.equal((await put("medic", "als", "non_driver")).status, 409, "a paramedic still needs a current ALS certification");
  const type = (await call("GET", "/certification-types", null, a)).body.find((t) => t.code === "PARAMEDIC");
  await call("POST", "/certifications", { crewMemberId: ctx.medic.crew_member_id, certificationTypeId: type.certification_type_id, issuingBody: "NY DOH", issuedOn: "2025-01-01", expiresOn: "2030-01-01" }, a);
  assert.equal((await put("medic", "als", "non_driver")).status, 200);
  assert.equal(await status(), "available", "with a paramedic aboard it goes in service");
  assert.equal((await put("emt", "als", "non_driver")).status, 200, "an EMT rides along on an ALS unit without an ALS certification");
  const full = await put("emt2", "als", "non_driver");
  assert.equal(full.status, 409, "a unit holds at most 3 crew");
  assert.match(full.body.error, /3 crew/);
  const mvoSeat = await call("PATCH", `/crew/${ctx.mvo.crew_member_id}/seat`, { seatRole: "non_driver" }, a);
  assert.equal(mvoSeat.status, 200, "driving permission is separate from MVO level; an MVO may ride as non-driver");
  const emtDriverSeat = await call("PATCH", `/crew/${ctx.emt.crew_member_id}/seat`, { seatRole: "driver" }, a);
  assert.equal(emtDriverSeat.status, 200, "an explicitly eligible EMT can take over as the unit's driver");
  assert.equal(await status(), "available", "an eligible EMT driver plus the paramedic keeps the ALS unit in service");
});

test("seats: an EMT can be the driver on an ALS unit paired with a paramedic, only one driver per unit, and dispatchers can staff units", async () => {
  const a = await tokenFor("boss@a.test");
  const disp = (await call("POST", "/users", { email: "d2@a.test", displayName: "Dee Dispatch", roles: ["dispatcher"], password: PW }, a)).body;
  const dispTok = await tokenFor("d2@a.test");
  const unit = (await call("POST", "/units", { designation: "Medic 7", capabilityLevel: "ALS" }, a)).body;
  const medic2 = (await call("POST", "/users", { email: "m2@a.test", displayName: "Max Medic", roles: ["crew"], fieldLevel: "paramedic", canDrive: true, password: PW }, a)).body;
  const emtDriver = (await call("POST", "/users", { email: "ed@a.test", displayName: "Ed Driver", roles: ["crew"], fieldLevel: "emt", canDrive: true, password: PW }, a)).body;
  const type = (await call("GET", "/certification-types", null, a)).body.find((x) => x.code === "PARAMEDIC");
  await call("POST", "/certifications", { crewMemberId: medic2.crew_member_id, certificationTypeId: type.certification_type_id, issuingBody: "NY DOH", issuedOn: "2025-01-01", expiresOn: "2030-01-01" }, a);
  const units = async () => (await call("GET", "/units", null, a)).body.find((u) => u.unit_designation === "Medic 7");
  assert.equal((await call("PUT", `/crew/${medic2.crew_member_id}/unit`, { unitId: unit.unit_id, seatRole: "non_driver" }, dispTok)).status, 200, "a dispatcher can put crew on a unit");
  assert.equal((await units()).current_status, "out_of_service", "a paramedic alone has no driver");
  const put = await call("PUT", `/crew/${emtDriver.crew_member_id}/unit`, { unitId: unit.unit_id, seatRole: "driver" }, dispTok);
  assert.equal(put.status, 200);
  const now = await units();
  assert.equal(now.current_status, "available", "driver (an EMT) + paramedic puts an ALS unit in service");
  assert.deepEqual(now.crew.map((c) => [c.name, c.role, c.fieldLevel]).sort(), [["Ed Driver", "driver", "emt"], ["Max Medic", "non_driver", "paramedic"]]);
  assert.ok(now.crew.every((c) => c.crewMemberId), "each crew entry carries the id the OPS board needs");
  assert.equal((await call("PATCH", `/crew/${medic2.crew_member_id}/seat`, { seatRole: "driver" }, dispTok)).status, 409, "only one driver");
  assert.equal((await call("PATCH", `/crew/${emtDriver.crew_member_id}/seat`, { seatRole: "non_driver" }, dispTok)).status, 200);
  assert.equal((await units()).current_status, "out_of_service", "no driver, so out of service again");
  const nobody = await tokenFor("emt@a.test");
  assert.equal((await call("PUT", `/crew/${medic2.crew_member_id}/unit`, { unitId: null }, nobody)).status, 403, "crew can't staff units");
  const roster = (await call("GET", "/ops/roster?unassigned=1", null, dispTok)).body;
  assert.ok(roster.every((r) => !r.unit_id) && roster.some((r) => r.name === "Pat Medic") === false);
  assert.ok((await call("GET", "/ops/roster?q=ed", null, dispTok)).body.some((r) => r.name === "Ed Driver"), "search by name");
  assert.equal((await call("GET", "/ops/roster", null, nobody)).status, 403);
  ctx.dispTok = dispTok; ctx.disp = disp; ctx.medic2 = medic2; ctx.emtDriver = emtDriver; ctx.medic7 = unit;
});

test("fixing a mistake: name, email and employee number can be corrected; a taken email is refused; the person signs in with the new email", async () => {
  const a = await tokenFor("boss@a.test");
  const u = (await call("POST", "/users", { email: "typo@a.test", displayName: "Jon Smyth", roles: ["dispatcher"], password: PW }, a)).body;
  assert.equal((await call("PATCH", `/users/${u.user_id}`, { email: "boss@a.test" }, a)).status, 409, "an email already in use");
  assert.equal((await call("PATCH", `/users/${u.user_id}`, { email: "root@platform.test" }, a)).status, 409, "...including a platform admin's");
  assert.equal((await call("PATCH", `/users/${u.user_id}`, { email: "not an email" }, a)).status, 400);
  const fixed = await call("PATCH", `/users/${u.user_id}`, { email: "Jon.Smith@a.test", displayName: "Jon Smith", employeeNumber: "9001" }, a);
  assert.equal(fixed.status, 200);
  assert.equal(fixed.body.email, "jon.smith@a.test");
  assert.equal((await call("POST", "/auth/login", { email: "typo@a.test", password: PW })).status, 401, "the old email no longer works");
  assert.equal((await call("POST", "/auth/login", { email: "jon.smith@a.test", password: PW })).body.step, "mfa_setup");
  const row = (await call("GET", "/users?q=9001", null, a)).body[0];
  assert.deepEqual([row.display_name, row.employee_number], ["Jon Smith", "9001"]);
});

test("long staff lists: search, filter by field/office, and page through with a total count", async () => {
  const a = await tokenFor("boss@a.test");
  for (let i = 0; i < 6; i++) await call("POST", "/users", { email: `bulk${i}@a.test`, displayName: `Bulk Person ${i}`, roles: i % 2 ? ["crew"] : ["biller"], fieldLevel: i % 2 ? "emt" : undefined, password: PW }, a);
  const raw = await fetch(`${base}/users?q=Bulk&limit=4&offset=0`, { headers: { Authorization: `Bearer ${a}` } });
  assert.equal(raw.headers.get("x-total-count"), "6");
  assert.equal((await raw.json()).length, 4);
  assert.equal((await call("GET", "/users?q=Bulk&limit=4&offset=4", null, a)).body.length, 2);
  const field = (await call("GET", "/users?q=Bulk&kind=field", null, a)).body, office = (await call("GET", "/users?q=Bulk&kind=office", null, a)).body;
  assert.equal(field.length, 3); assert.equal(office.length, 3);
  assert.ok(field.every((u) => u.field_level) && office.every((u) => u.roles.includes("biller")));
  assert.equal((await call("GET", "/users?q=%25", null, a)).body.length, 0, "a % in the search is just a character");
});

test("driving eligibility is independent of field level and cannot be revoked while a person is a current or future scheduled Driver", async () => {
  const a = await tokenFor("boss@a.test");
  const make = async (email, name, fieldLevel, canDrive) => {
    const body = { email, displayName: name, roles: ["crew"], fieldLevel, password: PW };
    if (canDrive !== undefined) body.canDrive = canDrive;
    const r = await call("POST", "/users", body, a);
    assert.equal(r.status, 201, JSON.stringify(r.body));
    return r.body;
  };
  const emt = await make("eligibility-emt@a.test", "Eligible EMT", "emt", false);
  assert.equal(emt.can_drive, false, "new field personnel default to not eligible");
  const unit = (await call("POST", "/units", { designation: "Eligibility BLS 1", capabilityLevel: "BLS" }, a)).body;
  const refused = await call("PUT", `/crew/${emt.crew_member_id}/unit`, { unitId: unit.unit_id, seatRole: "driver" }, a);
  assert.equal(refused.status, 409, "an EMT is not automatically a driver");
  assert.match(refused.body.error, /not eligible to drive/i);
  assert.equal((await call("PUT", `/crew/${emt.crew_member_id}/unit`, { unitId: unit.unit_id, seatRole: "non_driver" }, a)).status, 200);
  assert.equal((await call("PATCH", `/crew/${emt.crew_member_id}/seat`, { seatRole: "driver" }, a)).status, 409, "the direct seat-change endpoint also enforces eligibility");
  assert.equal((await call("PUT", `/crew/${emt.crew_member_id}/unit`, { unitId: null }, a)).status, 200);

  assert.equal((await call("PATCH", `/users/${emt.user_id}`, { canDrive: true }, a)).status, 200);
  assert.equal((await call("PUT", `/crew/${emt.crew_member_id}/unit`, { unitId: unit.unit_id, seatRole: "driver" }, a)).status, 200, "an explicitly eligible EMT can drive");
  assert.equal((await call("PATCH", `/users/${emt.user_id}`, { canDrive: false }, a)).status, 409, "eligibility cannot be removed while actively assigned as Driver");
  assert.equal((await call("PUT", `/crew/${emt.crew_member_id}/unit`, { unitId: null }, a)).status, 200);

  const startsAt = new Date(Date.now() + 48 * 3600000).toISOString();
  const endsAt = new Date(Date.now() + 60 * 3600000).toISOString();
  const scheduled = await call("POST", "/schedule", { crewMemberId: emt.crew_member_id, unitId: unit.unit_id, seatRole: "driver", startsAt, endsAt }, a);
  assert.equal(scheduled.status, 201, JSON.stringify(scheduled.body));
  assert.equal((await call("PATCH", `/users/${emt.user_id}`, { canDrive: false }, a)).status, 409, "future scheduled Driver shifts also retain their permission");
  assert.equal((await call("PATCH", `/schedule/${scheduled.body.shiftIds[0]}`, { seatRole: "non_driver" }, a)).status, 200);
  assert.equal((await call("PATCH", `/users/${emt.user_id}`, { canDrive: false }, a)).status, 200, "permission can be disabled after all current/future Driver duties are removed");
  const refusedDriverShift = await call("POST", "/schedule", {
    crewMemberId: emt.crew_member_id, unitId: unit.unit_id, seatRole: "driver",
    startsAt: new Date(Date.now() + 96 * 3600000).toISOString(),
    endsAt: new Date(Date.now() + 108 * 3600000).toISOString(),
  }, a);
  assert.equal(refusedDriverShift.status, 409, "scheduled Driver creation rechecks the current permission");
  assert.match(refusedDriverShift.body.error, /not eligible to drive/i);
  const nonDriverShift = await call("POST", "/schedule", {
    crewMemberId: emt.crew_member_id, unitId: unit.unit_id, seatRole: "non_driver",
    startsAt: new Date(Date.now() + 72 * 3600000).toISOString(),
    endsAt: new Date(Date.now() + 84 * 3600000).toISOString(),
  }, a);
  assert.equal(nonDriverShift.status, 201, JSON.stringify(nonDriverShift.body));
  const refusedScheduledDriver = await call("PATCH", `/schedule/${nonDriverShift.body.shiftIds[0]}`, { seatRole: "driver" }, a);
  assert.equal(refusedScheduledDriver.status, 409, "editing a scheduled seat also rechecks eligibility");
  assert.match(refusedScheduledDriver.body.error, /not eligible to drive/i);
  // Keep this test's future shifts from affecting the schedule/report tests that follow.
  assert.equal((await call("DELETE", `/schedule/${scheduled.body.shiftIds[0]}`, null, a)).status, 200);
  assert.equal((await call("DELETE", `/schedule/${nonDriverShift.body.shiftIds[0]}`, null, a)).status, 200);

  const medic = await make("eligible-medic@a.test", "Eligible Medic", "paramedic", true);
  const medicUnit = (await call("POST", "/units", { designation: "Eligibility BLS 2", capabilityLevel: "BLS" }, a)).body;
  assert.equal((await call("PUT", `/crew/${medic.crew_member_id}/unit`, { unitId: medicUnit.unit_id, seatRole: "driver" }, a)).status, 200, "a paramedic can drive when explicitly eligible");

  const removedFieldRole = await make("field-role-removed@a.test", "Former Field Staff", "emt", true);
  const roleUnit = (await call("POST", "/units", { designation: "Eligibility BLS 3", capabilityLevel: "BLS" }, a)).body;
  assert.equal((await call("PUT", `/crew/${removedFieldRole.crew_member_id}/unit`, { unitId: roleUnit.unit_id, seatRole: "driver" }, a)).status, 200);
  const roleChange = await call("PATCH", `/users/${removedFieldRole.user_id}`, { roles: ["dispatcher"], fieldLevel: null }, a);
  assert.equal(roleChange.status, 200, JSON.stringify(roleChange.body));
  assert.equal(roleChange.body.can_drive, false, "removing the field role also removes driving eligibility");
  assert.equal((await call("GET", "/units", null, a)).body.find((u) => u.unit_id === roleUnit.unit_id).crew.length, 0, "removing the field role ends the current OPS assignment");
});

test("charts belong to the unit's clinical crew: MVOs and office staff never get one, submitting locks it, only QA/QI can reopen it, and corrections go to one named person", async () => {
  const a = await tokenFor("boss@a.test");
  const tok = {};
  for (const k of ["medic", "emt", "emt2", "mvo", "qa"]) tok[k] = await tokenFor(`${k}@a.test`);   // one at a time: each sign-in moves the shared test clock
  const inc = (await call("POST", "/incidents", { incidentType: "emergency_911", priority: "urgent", sceneAddress: "5 Chart Ave" }, a)).body.incident_id;
  ctx.chartIncident = inc;
  assert.equal((await call("POST", `/incidents/${inc}/assignments`, { unitId: ctx.als.unit_id, role: "primary" }, a)).status, 201);

  // who can start a chart
  assert.equal((await call("POST", "/pcr", { incidentId: inc }, tok.mvo)).status, 403, "an MVO can't chart");
  assert.equal((await call("POST", "/pcr", { incidentId: inc }, a)).status, 403, "office staff can't chart");
  assert.equal((await call("POST", "/pcr", { incidentId: inc }, tok.emt2)).status, 403, "an EMT on some other unit can't chart this call");
  const created = await call("POST", "/pcr", { incidentId: inc }, tok.emt);
  assert.equal(created.status, 201);
  const pcr = created.body.pcr_id;
  assert.equal(created.body.unit_id, ctx.als.unit_id, "the chart is tied to the unit that treated the patient");
  assert.equal((await call("POST", "/pcr", { incidentId: inc }, tok.emt)).body.pcr_id, pcr, "asking again returns the same chart");
  const crewOnChart = (await q("SELECT cm.first_name FROM pcr_crew pc JOIN crew_members cm ON cm.crew_member_id = pc.crew_member_id WHERE pc.pcr_id = $1 ORDER BY 1", [pcr])).map((r) => r.first_name);
  assert.deepEqual(crewOnChart, ["Eli", "Pat"], "the EMT and the paramedic; never the MVO");

  // the crew can edit while it's a draft; nobody else can open it
  assert.equal((await call("POST", `/pcr/${pcr}/vitals`, { heartRate: 88, bpSystolic: 120, bpDiastolic: 80 }, tok.medic)).status, 201);
  assert.equal((await call("PATCH", `/pcr/${pcr}/narrative`, { clinicalNarrative: "Found patient seated." }, tok.emt)).status, 200);
  for (const [who, t] of [["mvo", tok.mvo], ["office", a], ["qa", tok.qa], ["other emt", tok.emt2]]) {
    assert.equal((await call("GET", `/pcr/${pcr}`, null, t)).status, 403, `${who} can't read a draft`);
  }

  // submit: missing pieces are named first, then it locks
  const missing = await call("POST", `/pcr/${pcr}/submit`, {}, tok.emt);
  assert.equal(missing.status, 409);
  assert.ok(missing.body.missing.includes("has_disposition"));
  assert.equal((await call("POST", `/pcr/${pcr}/submit`, { acknowledgeMissing: true }, tok.emt)).status, 200);
  assert.equal((await call("GET", `/pcr/${pcr}`, null, tok.emt)).status, 403, "once submitted the crew can't open it");
  assert.match((await call("GET", `/pcr/${pcr}`, null, tok.emt)).body.error, /locked/i);
  assert.equal((await call("PATCH", `/pcr/${pcr}/narrative`, { clinicalNarrative: "sneaky edit" }, tok.medic)).status, 403);
  assert.equal((await call("POST", `/pcr/${pcr}/vitals`, { heartRate: 200 }, tok.medic)).status, 403);
  await assert.rejects(() => admin.query("UPDATE patient_care_records SET clinical_narrative = 'direct' WHERE pcr_id = $1", [pcr]), /locked/i, "the database itself refuses edits to a submitted chart");
  assert.equal((await call("GET", "/pcr/mine", null, tok.emt)).body.charts.length, 0, "a submitted chart isn't in the crew's list");

  // QA/QI: the review queue, reading, and what they can't do
  assert.equal((await call("GET", "/qa/charts", null, a)).status, 403, "a supervisor isn't QA/QI unless given the role");
  const queue = (await call("GET", "/qa/charts?status=submitted", null, tok.qa)).body;
  assert.equal(queue.length, 1);
  assert.equal(queue[0].unit_designation, "Medic 1");
  const review = await call("GET", `/pcr/${pcr}`, null, tok.qa);
  assert.equal(review.status, 200);
  assert.equal(review.body.access, "review");
  assert.equal(review.body.vitals.length, 1);
  assert.equal((await call("PATCH", `/pcr/${pcr}/narrative`, { clinicalNarrative: "qa edit" }, tok.qa)).status, 403, "QA reviews, doesn't edit");
  assert.equal((await call("GET", `/pcr/${pcr}`, null, tok.medic)).status, 403, "Pat has the QA/QI role but was on this call, so can't review its chart");
  assert.equal((await call("GET", "/qa/charts?status=submitted", null, tok.medic)).body.length, 0);
  assert.equal((await call("POST", `/pcr/${pcr}/reopen`, { assignToUserId: ctx.emt.user_id, note: "x" }, tok.qa)).status, 400, "a reason is required");
  assert.equal((await call("POST", `/pcr/${pcr}/reopen`, { assignToUserId: ctx.mvo.user_id, note: "Add the second set of vitals" }, tok.qa)).status, 400, "only someone on the chart's clinical crew can be assigned");
  assert.equal((await call("POST", `/pcr/${pcr}/reopen`, { assignToUserId: ctx.emt2.user_id, note: "Add the second set of vitals" }, tok.qa)).status, 400, "...and not an outsider");

  // reopen for ONE member
  assert.equal((await call("POST", `/pcr/${pcr}/reopen`, { assignToUserId: ctx.emt.user_id, note: "Add the second set of vitals" }, tok.qa)).status, 200);
  const mine = (await call("GET", "/pcr/mine", null, tok.emt)).body;
  assert.equal(mine.charts.length, 1);
  assert.equal(mine.charts[0].status, "reopened");
  assert.match(mine.charts[0].reopen_note, /second set of vitals/);
  assert.equal((await call("GET", `/pcr/${pcr}`, null, tok.medic)).status, 403, "the partner on the same chart can't open it: it was sent to one person");
  assert.equal((await call("GET", "/pcr/mine", null, tok.medic)).body.charts.length, 0);
  const stats = (await call("GET", "/me/stats", null, tok.emt)).body;
  assert.deepEqual([stats.assigned, stats.completed, stats.pending, stats.awaitingCorrection], [1, 0, 1, 1]);
  const fixed = await call("GET", `/pcr/${pcr}`, null, tok.emt);
  assert.equal(fixed.body.access, "edit");
  assert.equal((await call("POST", `/pcr/${pcr}/vitals`, { heartRate: 84, bpSystolic: 118, bpDiastolic: 78 }, tok.emt)).status, 201);
  assert.equal((await call("DELETE", `/pcr/${pcr}/vitals/${fixed.body.vitals[0].vital_id}`, null, tok.emt)).status, 200, "an entry made by mistake can be removed while it's open to you");
  await call("PUT", `/pcr/${pcr}/disposition`, { dispositionType: "transported", primaryImpression: "Chest pain" }, tok.emt);
  assert.equal((await call("POST", `/pcr/${pcr}/submit`, {}, tok.emt)).status, 200);
  assert.deepEqual((await call("GET", "/pcr/mine", null, tok.emt)).body.charts, []);
  const events = (await call("GET", `/pcr/${pcr}`, null, tok.qa)).body.events.map((e) => e.kind);
  assert.deepEqual(events, ["created", "submitted", "reopened", "resubmitted"]);

  // sign-off
  assert.equal((await call("POST", `/pcr/${pcr}/approve`, {}, tok.medic)).status, 403, "can't approve a chart you were on");
  assert.equal((await call("POST", `/pcr/${pcr}/approve`, {}, tok.qa)).status, 200);
  assert.equal((await call("GET", `/pcr/${pcr}`, null, tok.qa)).body.status, "finalized");
  assert.equal((await call("POST", `/pcr/${pcr}/reopen`, { assignToUserId: ctx.emt.user_id, note: "too late now" }, tok.qa)).status, 409);
  const done = (await call("GET", "/me/stats", null, tok.emt)).body;
  assert.deepEqual([done.assigned, done.completed, done.pending], [1, 1, 0]);
  const mvoStats = (await call("GET", "/me/stats", null, tok.mvo)).body;
  assert.deepEqual([mvoStats.assigned, mvoStats.completed, mvoStats.pending, mvoStats.canChart], [1, 0, 0, false], "an MVO has calls but never charts");
  assert.ok((await q("SELECT count(*) AS n FROM audit_log WHERE action = 'view' AND table_name = 'patient_care_records' AND record_id = $1", [pcr]))[0].n >= 2, "every chart open is audited");
});

test("checks: the driver does the vehicle, an EMT the BLS equipment, the paramedic the ALS equipment; each is due once per crew, and swapping the vehicle makes a new vehicle check due", async () => {
  const a = await tokenFor("boss@a.test"), disp = ctx.dispTok;
  const mvo = await tokenFor("mvo@a.test"), emt = await tokenFor("emt@a.test"), medic = await tokenFor("medic@a.test");
  const row = async (n) => (await call("GET", "/unit-checks/status", null, a)).body.find((u) => u.unit_designation === n);
  const answer = async (kind, tok, fail) => {
    const items = (await call("GET", `/checklist?unitId=${ctx.als.unit_id}&kind=${kind}`, null, tok)).body;
    return { items, body: { unitId: ctx.als.unit_id, kind, items: items.map((i, n) => ({ itemId: i.item_id, ok: !(fail && n === 0), note: fail && n === 0 ? "Strap frayed" : undefined })) } };
  };

  const v1 = await call("POST", "/fleet", { vehicleNumber: "214", makeModel: "Ford F-450", plate: "ABC123" }, a);
  assert.equal(v1.status, 201);
  assert.equal((await call("POST", "/fleet", { vehicleNumber: "214" }, a)).status, 409, "a vehicle number is used once");
  const v2 = (await call("POST", "/fleet", { vehicleNumber: "215" }, a)).body;
  assert.equal((await call("POST", "/fleet", { vehicleNumber: "216" }, emt)).status, 403, "crew can't edit the fleet");

  // no vehicle yet: nothing to check, and the vehicle check can't be recorded
  const before = await row("Medic 1");
  assert.equal(before.checks.vehicle.required, false);
  const veh = await answer("vehicle", emt);
  assert.equal((await call("POST", "/unit-checks", veh.body, mvo)).status, 409, "assign a vehicle first");
  assert.equal((await call("PUT", `/units/${ctx.als.unit_id}/vehicle`, { fleetVehicleId: v1.body.fleet_vehicle_id }, emt)).status, 403, "crew can't assign vehicles");
  assert.equal((await call("PUT", `/units/${ctx.als.unit_id}/vehicle`, { fleetVehicleId: v1.body.fleet_vehicle_id }, disp)).status, 200, "a dispatcher can");
  assert.equal((await call("GET", "/units", null, a)).body.find((u) => u.unit_designation === "Medic 1").vehicle_number, "214");

  let s = await row("Medic 1");
  assert.deepEqual([s.checks.vehicle.due, s.checks.bls.due, s.checks.als.due], [true, true, true], "a crewed unit with a vehicle owes all three");
  assert.equal(s.checks.vehicle.owner, "the driver");
  assert.ok(veh.items.length > 0 && veh.items.every((i) => i.section === "vehicle"), "the vehicle check is only vehicle items");
  assert.ok((await answer("bls", emt)).items.every((i) => i.section === "equipment" && i.applies_to === "BLS"));
  assert.ok((await answer("als", medic)).items.every((i) => i.applies_to === "ALS" || i.applies_to === "CCT"));

  // who may record which: the MVO is now a non-driver; the explicitly eligible EMT holds the Driver seat.
  assert.equal((await call("POST", "/unit-checks", veh.body, mvo)).status, 403, "a non-driver cannot do the vehicle check");
  assert.equal((await call("POST", "/unit-checks", veh.body, emt)).status, 201, "the eligible EMT assigned as driver can");
  const bls = await answer("bls", emt);
  assert.equal((await call("POST", "/unit-checks", bls.body, mvo)).status, 403, "an MVO doesn't do the equipment check");
  assert.equal((await call("POST", "/unit-checks", bls.body, emt)).status, 201);
  const als = await answer("als", medic, true);
  assert.equal((await call("POST", "/unit-checks", (await answer("als", emt)).body, emt)).status, 403, "only the paramedic does the ALS check");
  const alsFail = await call("POST", "/unit-checks", als.body, medic);
  assert.equal(alsFail.status, 201);
  assert.equal(alsFail.body.result, "fail");
  assert.equal((await call("POST", "/unit-checks", { ...als.body, items: als.body.items.map((i) => ({ ...i, note: undefined })) }, medic)).status, 400, "a not-OK line needs a note");
  assert.equal((await call("POST", "/unit-checks", { unitId: ctx.als.unit_id, kind: "bls", items: [] }, emt)).status, 400, "every line must be answered");
  const blsUnit = (await call("GET", "/units", null, a)).body.find((u) => u.unit_designation === "Rig 9");
  assert.equal((await call("POST", "/unit-checks", { unitId: blsUnit.unit_id, kind: "als", items: [] }, a)).status, 409, "a BLS unit has no ALS check");

  s = await row("Medic 1");
  assert.deepEqual([s.checks.vehicle.due, s.checks.bls.due, s.checks.als.due], [false, false, false]);
  assert.deepEqual(s.checks.als.failed_items, [als.items[0].label]);
  assert.equal(s.any_failed, true, "a failed check flags the unit");
  assert.equal(s.check_due, false);

  // 14 hours later the crew still owes a new round
  await admin.query("UPDATE unit_checks SET performed_at = now() - interval '14 hours' WHERE unit_id = $1", [ctx.als.unit_id]);
  assert.equal((await row("Medic 1")).check_due, true);
  await call("POST", "/unit-checks", (await answer("vehicle", emt)).body, emt);
  await call("POST", "/unit-checks", (await answer("bls", emt)).body, emt);
  await call("POST", "/unit-checks", (await answer("als", medic)).body, medic);
  s = await row("Medic 1");
  assert.deepEqual([s.checks.vehicle.due, s.checks.bls.due, s.checks.als.due, s.any_failed], [false, false, false, false], "a new passing round clears the flag");

  // MVA or a breakdown: switch vehicles, the unit stays active, the old vehicle comes out of service with a reason
  assert.equal((await call("PUT", `/units/${ctx.als.unit_id}/vehicle`, { fleetVehicleId: v2.fleet_vehicle_id, markOldOutOfService: true }, disp)).status, 400, "a reason is required");
  const unitBefore = (await call("GET", "/units", null, a)).body.find((u) => u.unit_designation === "Medic 1").current_status;
  assert.equal((await call("PUT", `/units/${ctx.als.unit_id}/vehicle`, { fleetVehicleId: v2.fleet_vehicle_id, markOldOutOfService: true, reason: "Mechanical: overheating" }, disp)).status, 200);
  const nowUnit = (await call("GET", "/units", null, a)).body.find((u) => u.unit_designation === "Medic 1");
  assert.equal(nowUnit.vehicle_number, "215");
  assert.equal(nowUnit.current_status, unitBefore, "the unit's status didn't change");
  const fleet = (await call("GET", "/fleet", null, disp)).body;
  const old = fleet.find((f) => f.vehicle_number === "214");
  assert.deepEqual([old.status, old.out_of_service_reason, old.unit_id], ["out_of_service", "Mechanical: overheating", null]);
  assert.equal(fleet.find((f) => f.vehicle_number === "215").unit_designation, "Medic 1");
  s = await row("Medic 1");
  assert.equal(s.checks.vehicle.due, true, "the new vehicle needs its own vehicle check");
  assert.equal(s.checks.bls.due, false, "the equipment didn't change, so those checks stand");
  // A vehicle goes with the crew, so Rig 9 needs someone aboard before it can take one (taken off again below).
  assert.equal((await call("PUT", `/crew/${ctx.emt2.crew_member_id}/unit`, { unitId: blsUnit.unit_id, seatRole: "driver" }, a)).status, 200);
  assert.equal((await call("PUT", `/units/${blsUnit.unit_id}/vehicle`, { fleetVehicleId: old.fleet_vehicle_id }, disp)).status, 409, "an out-of-service vehicle can't be assigned");
  assert.equal((await call("POST", `/fleet/${old.fleet_vehicle_id}/return-to-service`, {}, disp)).status, 200);
  assert.equal((await call("PUT", `/units/${blsUnit.unit_id}/vehicle`, { fleetVehicleId: v2.fleet_vehicle_id }, disp)).status, 409, "a vehicle can only be on one unit");
  assert.equal((await call("PUT", `/units/${blsUnit.unit_id}/vehicle`, { fleetVehicleId: old.fleet_vehicle_id }, disp)).status, 200);

  // periodic inspections belong to the vehicle, and follow it
  assert.equal((await call("POST", "/unit-checks/inspection", { fleetVehicleId: v2.fleet_vehicle_id, kind: "dmv_inspection", result: "pass", nextDue: "2027-06-30" }, emt)).status, 403);
  assert.equal((await call("POST", "/unit-checks/inspection", { fleetVehicleId: v2.fleet_vehicle_id, kind: "dmv_inspection", result: "pass", nextDue: "2027-06-30" }, a)).status, 201);
  assert.equal((await row("Medic 1")).periodic[0].kind, "dmv_inspection");
  const comp = (await call("GET", "/vehicles", null, a)).body.find((v) => v.unit_designation === "215");
  assert.equal(String(comp.next_inspection_due).slice(0, 10), "2027-06-30");
  assert.equal((await call("PUT", `/units/${blsUnit.unit_id}/vehicle`, { fleetVehicleId: null }, disp)).status, 200, "a vehicle can be taken off");
  assert.equal((await call("PUT", `/crew/${ctx.emt2.crew_member_id}/unit`, { unitId: null }, a)).status, 200);   // Rig 9 is empty again for the tests that follow
});

test("saved places: a supervisor keeps the list, anyone searches it, and a call can point at one as its destination (which the chart then starts from)", async () => {
  const a = await tokenFor("boss@a.test"), b = await tokenFor("boss@b.test");
  await call("POST", `/incidents/${ctx.chartIncident}/complete`, {}, a);   // frees Medic 1 from the earlier call
  assert.equal((await call("POST", "/facilities", { name: "x", facilityType: "hospital", address: "1 St" }, a)).status, 400);
  const made = await call("POST", "/facilities", { name: "BronxCare Hospital Center", facilityType: "hospital", address: "1650 Grand Concourse, Bronx", lat: 40.8396, lon: -73.9115, accessNotes: "Use the ED ambulance bay" }, a);
  assert.equal(made.status, 201);
  assert.equal((await call("POST", "/facilities", { name: "bronxcare hospital center", facilityType: "hospital", address: "dup address" }, a)).status, 409, "no duplicates");
  assert.equal((await call("POST", "/facilities", { name: "Anywhere", facilityType: "hospital", address: "1 St", lat: 1, lon: 1 }, ctx.dispTok)).status, 403, "dispatchers search, supervisors edit");
  const found = (await call("GET", "/facilities?q=bronx", null, ctx.dispTok)).body;
  assert.equal(found[0].name, "BronxCare Hospital Center");
  assert.equal(found[0].lat, 40.8396);
  assert.equal((await call("GET", "/facilities?q=bronx", null, b)).body.length, 0, "another company can't see it");

  const call1 = await call("POST", "/incidents", { incidentType: "ift_on_demand", priority: "urgent", sceneAddress: "Somewhere Nursing Home", destinationText: "BronxCare Hospital Center", destinationFacilityId: made.body.facility_id, destLat: 40.8396, destLon: -73.9115 }, a);
  assert.equal(call1.status, 201);
  assert.equal(call1.body.destination_facility_id, made.body.facility_id);
  assert.equal((await call("PATCH", `/incidents/${call1.body.incident_id}`, { destinationFacilityId: null }, a)).body.destination_facility_id, null, "it can be cleared");
  await call("PATCH", `/incidents/${call1.body.incident_id}`, { destinationFacilityId: made.body.facility_id }, a);
  // the crew's chart starts from what dispatch knows
  await call("POST", `/incidents/${call1.body.incident_id}/assignments`, { unitId: ctx.als.unit_id, role: "primary" }, a);
  await call("PATCH", `/units/${ctx.als.unit_id}/status`, { status: "on_scene" }, a);
  const emt = await tokenFor("emt@a.test");
  const chart = (await call("POST", "/pcr", { incidentId: call1.body.incident_id }, emt)).body;
  const open = (await call("GET", `/pcr/${chart.pcr_id}`, null, emt)).body;
  assert.equal(open.call.destination_facility_name, "BronxCare Hospital Center");
  assert.ok(open.times.dispatchedAt && open.times.onSceneAt, "dispatch and on-scene times come from the status history");
  assert.equal(open.times.leftSceneAt, null);
});

test("schedule: shifts can't overlap for a person, on-duty people are listed first, and 'crew units as scheduled' shows its plan before changing anything", async () => {
  const a = await tokenFor("boss@a.test"), disp = ctx.dispTok, crewTok = await tokenFor("emt@a.test");
  const hr = (h) => new Date(Date.now() + h * 3600000).toISOString();
  const shift = (who, over = {}) => call("POST", "/schedule", { crewMemberId: ctx[who].crew_member_id, unitId: ctx.medic7.unit_id, startsAt: hr(-1), endsAt: hr(11), ...over }, disp);

  assert.equal((await call("POST", "/schedule", { crewMemberId: ctx.medic2.crew_member_id, startsAt: hr(0), endsAt: hr(8) }, crewTok)).status, 403, "crew can't edit the schedule");
  assert.equal((await shift("medic2", { startsAt: hr(5), endsAt: hr(1) })).status, 400, "ends before it starts");
  assert.equal((await shift("medic2", { endsAt: hr(30) })).status, 400, "over 24 hours");
  const m = await shift("medic2");
  assert.equal(m.status, 201);
  const clash = await shift("medic2", { startsAt: hr(6), endsAt: hr(18) });
  assert.equal(clash.status, 409);
  assert.ok(clash.body.conflict.startsAt, "the clashing shift is returned so the screen can show it");
  const many = await call("POST", "/schedule", { crewMemberId: ctx.medic2.crew_member_id, unitId: ctx.medic7.unit_id, occurrences: [1, 2, 3].map((d) => ({ startsAt: hr(24 * d + 12), endsAt: hr(24 * d + 24) })) }, disp);
  assert.equal(many.body.created, 3, "the same shift across several days");
  assert.equal((await call("POST", "/schedule", { crewMemberId: ctx.medic2.crew_member_id, occurrences: [{ startsAt: hr(24 * 5), endsAt: hr(24 * 5 + 8) }, { startsAt: hr(24 * 2 + 14), endsAt: hr(24 * 2 + 20) }] }, disp)).status, 409, "all or nothing: one clash saves none");
  assert.equal((await call("GET", `/schedule?from=${hr(-2)}&to=${hr(24 * 6)}`, null, disp)).body.length, 4, "nothing from the failed batch was saved");
  assert.equal((await shift("emtDriver", { seatRole: "driver" })).status, 201);
  assert.equal((await call("POST", "/schedule", { crewMemberId: ctx.disp.crew_member_id, startsAt: hr(0), endsAt: hr(8) }, disp)).status, 409, "office-only staff aren't scheduled on units");

  const roster = (await call("GET", "/ops/roster?onDuty=1", null, disp)).body;
  assert.deepEqual(roster.map((r) => r.name).sort(), ["Ed Driver", "Max Medic"]);
  assert.ok(roster.every((r) => r.on_duty && r.shift_unit === "Medic 7"));
  const mine = (await call("GET", "/schedule/mine", null, await tokenFor("ed@a.test"))).body;
  assert.equal(mine.length, 1);
  assert.equal(mine[0].unit_designation, "Medic 7");

  // plan first. Medic 7 currently has Max (scheduled) and nobody else; an unscheduled extra is added to see them removed.
  const extra = (await call("POST", "/users", { email: "extra@a.test", displayName: "Extra Emt", roles: ["crew"], fieldLevel: "emt", password: PW }, a)).body;
  await call("PUT", `/crew/${extra.crew_member_id}/unit`, { unitId: ctx.medic7.unit_id, seatRole: "non_driver" }, disp);
  await call("PUT", `/crew/${ctx.emtDriver.crew_member_id}/unit`, { unitId: null }, disp);
  const plan = (await call("POST", "/schedule/apply", { dryRun: true }, disp)).body;
  assert.equal(plan.dryRun, true);
  assert.deepEqual(plan.remove.map((r) => r.name), ["Extra Emt"]);
  assert.deepEqual(plan.place.map((p) => [p.name, p.seat]), [["Ed Driver", "driver"]]);
  const stillThere = (await call("GET", "/units", null, a)).body.find((u) => u.unit_designation === "Medic 7");
  assert.ok(stillThere.crew.some((c) => c.name === "Extra Emt"), "a dry run changes nothing");

  const done = await call("POST", "/schedule/apply", {}, disp);
  assert.deepEqual([done.body.removed, done.body.placed, done.body.skipped.length], [1, 1, 0]);
  const after = (await call("GET", "/units", null, a)).body.find((u) => u.unit_designation === "Medic 7");
  assert.deepEqual(after.crew.map((c) => [c.name, c.role]).sort(), [["Ed Driver", "driver"], ["Max Medic", "non_driver"]]);
  assert.equal(after.current_status, "available", "crewed as scheduled: driver + paramedic");
  assert.equal((await call("POST", "/schedule/apply", { dryRun: true }, disp)).body.place.length, 0, "applying again has nothing left to do");

  const sh = (await call("GET", `/schedule?from=${hr(-2)}&to=${hr(14)}`, null, disp)).body.find((s) => s.name === "Max Medic");
  assert.equal((await call("PATCH", `/schedule/${sh.shift_id}`, { endsAt: hr(9), notes: "Covering for Sam" }, disp)).status, 200);
  assert.equal((await call("DELETE", `/schedule/${sh.shift_id}`, null, disp)).status, 200);
  assert.equal((await call("DELETE", `/schedule/${sh.shift_id}`, null, disp)).status, 404);
  assert.equal((await call("GET", "/schedule?from=2026-01-01&to=2027-06-01", null, disp)).status, 400, "ask for a month at a time");
  assert.equal((await call("GET", `/schedule?from=${hr(-2)}&to=${hr(24)}`, null, await tokenFor("boss@b.test"))).body.length, 0, "another company's schedule is invisible");
});

test("response-time report: counts and timed intervals by priority, for supervisors and compliance, not for crew", async () => {
  const a = await tokenFor("boss@a.test"), crewTok = await tokenFor("emt@a.test");
  assert.equal((await call("GET", "/reports/response?days=30", null, crewTok)).status, 403);
  const r = (await call("GET", "/reports/response?days=30", null, a)).body;
  assert.equal(r.days, 30);
  assert.ok(r.totalCalls >= 3 && r.byPriority.length >= 1);
  const timed = r.byPriority.find((p) => p.timed > 0);
  assert.ok(timed, "at least one priority has calls with a recorded on-scene time");
  for (const k of ["dispatchMedian", "turnoutMedian", "travelMedian", "responseMedian", "responseP90"]) assert.ok(timed[k] === null || timed[k] >= 0, `${k} is a non-negative number of seconds`);
  assert.ok(timed.responseP90 >= timed.responseMedian);
  assert.ok(r.daily.reduce((n, d) => n + d.calls, 0) >= 3);
  assert.equal((await call("GET", "/reports/response?days=999", null, a)).body.days, 30, "only the offered ranges");
  assert.equal((await call("GET", "/reports/response?days=7", null, await tokenFor("boss@b.test"))).body.totalCalls, 0, "another company's calls aren't in it");
});

test("R7 reports use immutable incident events for each call timeline and remain reporter-only and tenant-scoped", async () => {
  const supervisorB = await tokenFor("boss@b.test");
  const crewA = await tokenFor("emt@a.test");
  const receivedAt = new Date(Date.now() - 14 * 60_000);
  const assignedAt = new Date(Date.now() - 12 * 60_000);
  const enRouteAt = new Date(Date.now() - 8 * 60_000);
  const onSceneAt = new Date(Date.now() - 5 * 60_000);
  const incidentResponse = await call("POST", "/incidents", {
    incidentType: "emergency_911", priority: "emergent", sceneAddress: "R7 timeline test location",
  }, supervisorB);
  assert.equal(incidentResponse.status, 201, JSON.stringify(incidentResponse.body));
  const incidentId = incidentResponse.body.incident_id;
  const [vehicle] = await q(
    "INSERT INTO vehicles (tenant_id, unit_designation, capability_level) VALUES ($1, 'R7 Report Unit', 'BLS') RETURNING vehicle_id",
    [TB]
  );
  const [unit] = await q(
    "INSERT INTO units (tenant_id, vehicle_id, current_status) VALUES ($1, $2, 'available') RETURNING unit_id",
    [TB, vehicle.vehicle_id]
  );
  await q(
    `INSERT INTO incident_unit_assignments (tenant_id, incident_id, unit_id, role, assigned_at)
     VALUES ($1, $2, $3, 'primary', $4)`,
    [TB, incidentId, unit.unit_id, assignedAt]
  );
  await q(
    `UPDATE incidents SET call_received_at = $2, dispatched_at = $3
     WHERE incident_id = $1 AND tenant_id = $4`,
    [incidentId, receivedAt, assignedAt, TB]
  );
  await q(
    `UPDATE incident_events SET occurred_at = $2
     WHERE tenant_id = $1 AND incident_id = $3 AND kind = 'call_received'`,
    [TB, receivedAt, incidentId]
  );
  await q(
    `INSERT INTO incident_events (tenant_id, incident_id, unit_id, kind, actor_user_id, occurred_at)
     VALUES ($1, $2, $3, 'unit_assigned', $4, $5),
            ($1, $2, $3, 'unit_en_route', $4, $6),
            ($1, $2, $3, 'unit_on_scene', $4, $7)`,
    [TB, incidentId, unit.unit_id, UB, assignedAt, enRouteAt, onSceneAt]
  );
  // Deliberately misleading mutable status-history timestamps prove the report
  // uses the append-only event ledger rather than reconstructing a timeline.
  await q(
    `INSERT INTO unit_status_history (tenant_id, unit_id, incident_id, status, recorded_at)
     VALUES ($1, $2, $3, 'en_route', $4), ($1, $2, $3, 'on_scene', $5)`,
    [TB, unit.unit_id, incidentId, new Date(assignedAt.getTime() + 30_000), new Date(enRouteAt.getTime() + 30_000)]
  );

  const response = await call("GET", "/reports/response?days=30", null, supervisorB);
  assert.equal(response.status, 200);
  assert.ok(response.body.recentCalls.some((item) => item.incidentId === incidentId));
  const emergent = response.body.byPriority.find((item) => item.priority === "emergent");
  assert.ok(emergent);
  assert.equal(emergent.dispatchMedian, 120);
  assert.equal(emergent.turnoutMedian, 240);
  assert.equal(emergent.travelMedian, 180);
  assert.equal(emergent.responseMedian, 540);

  const timeline = await call("GET", `/reports/calls/${incidentId}/timeline`, null, supervisorB);
  assert.equal(timeline.status, 200);
  assert.deepEqual(timeline.body.intervals, { dispatchSeconds: 120, turnoutSeconds: 240, travelSeconds: 180, responseSeconds: 540 });
  assert.equal(timeline.body.units[0].unitDesignation, "R7 Report Unit");
  assert.deepEqual(timeline.body.events.map((event) => event.kind), ["call_received", "unit_assigned", "unit_en_route", "unit_on_scene"]);
  assert.equal(Object.hasOwn(timeline.body.incident, "sceneAddress"), false);
  assert.equal(Object.hasOwn(timeline.body.incident, "patientName"), false);
  assert.equal(Object.hasOwn(timeline.body.events[0], "note"), false);
  assert.equal((await call("GET", `/reports/calls/${incidentId}/timeline`, null, crewA)).status, 403);
  assert.equal((await call("GET", `/reports/calls/${incidentId}/timeline`, null, await tokenFor("boss@a.test"))).status, 404);
  assert.equal((await call("GET", "/reports/calls/not-a-uuid/timeline", null, supervisorB)).status, 404);
});

test("checklist: it's the agency's own, split into vehicle and equipment, importable by paste, and editable only by supervisors", async () => {
  const a = await tokenFor("boss@a.test"), emt = await tokenFor("emt@a.test");
  const all = (await call("GET", "/checklist", null, a)).body;
  assert.ok(all.some((i) => i.section === "vehicle") && all.some((i) => i.section === "equipment" && i.applies_to === "ALS"), "the starter list has vehicle items and BLS/ALS equipment");
  const imp = await call("POST", "/checklist/import", { text: "Pulse oximeter, 2\nSpine board\t3\tBLS\tImmobilization\nTraction splint, 1, ALS, Splints\nPulse oximeter, 2", appliesTo: "BLS", category: "Equipment" }, a);
  assert.equal(imp.status, 201);
  assert.deepEqual(imp.body, { added: 3, skipped: 1 }, "a pasted list is imported; duplicates are skipped");
  const tyres = await call("POST", "/checklist/import", { text: "Tire tread and pressure", section: "vehicle", category: "Vehicle" }, a);
  assert.equal(tyres.body.added, 1);
  assert.ok((await call("GET", `/checklist?unitId=${ctx.als.unit_id}&kind=vehicle`, null, emt)).body.some((i) => i.label === "Tire tread and pressure"), "an imported vehicle item lands on the driver's vehicle check");
  assert.equal((await call("POST", "/checklist/import", { text: "x" }, emt)).status, 403, "only supervisors edit the checklist");
  assert.equal((await call("POST", "/checklist", { label: "Bad", section: "nonsense" }, a)).status, 400);
});

test("units: rename, change level, delete when never used, retire when they have history", async () => {
  const a = await tokenFor("boss@a.test"), disp = ctx.dispTok;
  const list = async () => (await call("GET", "/units", null, a)).body.map((u) => u.unit_designation);
  const fresh = (await call("POST", "/units", { designation: "Spare 1", capabilityLevel: "BLS" }, a)).body;
  assert.equal((await call("PATCH", `/units/${fresh.unit_id}`, { designation: "Spare One" }, a)).status, 200);
  assert.ok((await list()).includes("Spare One"));
  assert.equal((await call("PATCH", `/units/${fresh.unit_id}`, { designation: "medic 1" }, a)).status, 409, "no two units share a name");
  assert.equal((await call("PATCH", `/units/${fresh.unit_id}`, { capabilityLevel: "XYZ" }, a)).status, 400);
  assert.equal((await call("PATCH", `/units/${fresh.unit_id}`, { capabilityLevel: "ALS" }, a)).status, 200);
  assert.equal((await call("PATCH", `/units/${fresh.unit_id}`, { designation: "Hijack" }, disp)).status, 403, "dispatchers don't rename units");
  assert.deepEqual(await call("DELETE", `/units/${fresh.unit_id}`, null, a).then((r) => r.body), { deleted: true });
  assert.ok(!(await list()).includes("Spare One"));

  const used = (await call("POST", "/units", { designation: "Used 3", capabilityLevel: "BLS" }, a)).body;
  const person = (await call("POST", "/users", { email: "tmp@a.test", displayName: "Tmp Emt", roles: ["crew"], fieldLevel: "emt", canDrive: true, password: PW }, a)).body;
  await call("PUT", `/crew/${person.crew_member_id}/unit`, { unitId: used.unit_id, seatRole: "driver" }, disp);
  assert.equal((await call("DELETE", `/units/${used.unit_id}`, null, a)).status, 409, "a crewed unit can't be deleted");
  await call("PUT", `/crew/${person.crew_member_id}/unit`, { unitId: null }, disp);
  assert.deepEqual((await call("DELETE", `/units/${used.unit_id}`, null, a)).body, { retired: true }, "a unit with history is retired, not erased");
  assert.ok(!(await list()).includes("Used 3"));
  assert.ok(!(await call("GET", "/unit-checks/status", null, a)).body.some((u) => u.unit_designation === "Used 3"), "retired units vanish from every list");
  assert.equal((await call("POST", "/units", { designation: "Used 3", capabilityLevel: "BLS" }, a)).status, 201, "the name can be reused");
  assert.equal((await q("SELECT count(*) AS n FROM units WHERE unit_id = $1 AND retired_at IS NOT NULL", [used.unit_id]))[0].n, "1", "its record is still there");

  const spare = (await call("POST", "/fleet", { vehicleNumber: "999" }, a)).body;
  assert.equal((await call("PATCH", `/fleet/${spare.fleet_vehicle_id}`, { vehicleNumber: "998", plate: "XYZ789" }, a)).status, 200);
  assert.equal((await call("PATCH", `/fleet/${spare.fleet_vehicle_id}`, { vehicleNumber: "214" }, a)).status, 409);
  assert.deepEqual((await call("DELETE", `/fleet/${spare.fleet_vehicle_id}`, null, a)).body, { deleted: true });
  const inUse = (await call("GET", "/fleet", null, a)).body.find((f) => f.vehicle_number === "215");
  assert.ok(inUse?.fleet_vehicle_id, "the fleet vehicle exists");
  assert.equal(inUse.unit_designation, "Medic 1", "the vehicle is still assigned to Medic 1 after the earlier vehicle swap");
  assert.equal((await call("DELETE", `/fleet/${inUse.fleet_vehicle_id}`, null, a)).status, 409, "a vehicle a unit is using can't be removed");
  const retired = (await call("GET", "/fleet", null, a)).body.find((f) => f.vehicle_number === "214");
  assert.deepEqual((await call("DELETE", `/fleet/${retired.fleet_vehicle_id}`, null, a)).body, { retired: true }, "a vehicle with history is retired");
  assert.ok(!(await call("GET", "/fleet", null, a)).body.some((f) => f.vehicle_number === "214"));
});

test("deactivating someone ends their session at once, and 8 bad passwords lock an account", async () => {
  const a = await tokenFor("boss@a.test");
  const t = await tokenFor("emt2@a.test");
  assert.equal((await call("PATCH", `/users/${ctx.emt2.user_id}`, { isActive: false }, a)).status, 200);
  assert.equal((await call("GET", "/units", null, t)).status, 401);
  assert.equal((await call("POST", "/auth/login", { email: "emt2@a.test", password: PW })).status, 401);
  assert.equal((await call("PATCH", `/users/${UA}`, { isActive: false }, a)).status, 400, "can't lock yourself out");
  for (let i = 0; i < 8; i++) await call("POST", "/auth/login", { email: "boss@b.test", password: `bad-password-${i}` });
  assert.equal((await call("POST", "/auth/login", { email: "boss@b.test", password: PW })).status, 429);
});

test("a supervisor can reset a person's two-step sign-in, and they set it up again on their next login", async () => {
  const a = await tokenFor("boss@a.test");
  assert.equal((await call("PATCH", `/users/${ctx.emt.user_id}`, { resetMfa: true }, a)).status, 200);
  const next = await call("POST", "/auth/login", { email: "emt@a.test", password: PW });
  assert.equal(next.body.step, "mfa_setup");
});

// ---- the platform administrator -----------------------------------------------------------
test("the platform admin runs companies and helps accounts, with its own session, and can't read any company's data", async () => {
  const bad = await call("POST", "/auth/login", { email: "root@platform.test", password: "wrong-wrong-wrong" });
  assert.equal(bad.status, 401);
  const r = await signIn("root@platform.test", "platform-password-123");
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(r.body.kind, "platform");
  const root = r.body.token;

  const companyToken = await tokenFor("boss@a.test");
  assert.equal((await call("GET", "/platform/tenants", null, companyToken)).status, 401, "a company session can't reach the platform");
  assert.equal((await call("GET", "/platform/releases", null, companyToken)).status, 401, "company sessions cannot inspect the privileged release catalog");
  assert.equal((await call("POST", "/platform/releases/deploy", { releaseId: "EMS-0010", target: "shared" }, companyToken)).status, 401, "company sessions cannot queue production deployments");
  assert.equal((await call("GET", "/units", null, root)).status, 401, "a platform session can't reach company data");
  assert.equal((await call("GET", "/incidents", null, root)).status, 401);
  assert.equal((await call("GET", "/platform/tenants", null, null)).status, 401);
  assert.equal((await call("GET", "/platform/releases", null, null)).status, 401);

  assert.deepEqual((await call("GET", "/platform/tenants", null, root)).body.map((t) => t.display_name), ["Company A", "Company B"]);
  assert.equal((await call("POST", "/platform/tenants", { name: "Company C", state: "NY", ownerEmail: "boss@a.test", ownerName: "Dup Owner", ownerPassword: PW }, root)).status, 409, "an email already in use can't start a company");
  const made = await call("POST", "/platform/tenants", { name: "Company C", state: "ny", ownerEmail: "owner@c.test", ownerName: "Casey Owner", ownerPassword: PW }, root);
  assert.equal(made.status, 201);
  const owner = await signIn("owner@c.test");
  assert.equal(owner.status, 200);
  assert.equal(owner.body.agency, "Company C");
  assert.ok(owner.body.user.roles.includes("supervisor") && owner.body.user.roles.includes("qa_qi"));
  assert.ok((await call("GET", "/checklist", null, owner.body.token)).body.length > 0, "a new company starts with the starter checklist");

  const users = (await call("GET", `/platform/tenants/${made.body.tenant_id}/users`, null, root)).body;
  assert.equal(users[0].email, "owner@c.test");
  assert.equal(users[0].mfa_enabled, true);
  assert.equal(Object.keys(users[0]).includes("password_hash"), false);

  const help = await call("PATCH", `/platform/users/${users[0].user_id}`, { password: "a-brand-new-password", resetMfa: true }, root);
  assert.equal(help.status, 200);
  assert.equal((await call("POST", "/auth/login", { email: "owner@c.test", password: PW })).status, 401, "old password stops working");
  assert.equal((await call("POST", "/auth/login", { email: "owner@c.test", password: "a-brand-new-password" })).body.step, "mfa_setup");
  const audit = await q("SELECT detail FROM audit_log WHERE tenant_id = $1 AND action = 'platform_support' ORDER BY audit_id", [made.body.tenant_id]);
  assert.deepEqual(audit.map((x) => x.detail.what), ["company created", "password reset, two-step sign-in reset"], "each platform action is in the company's own audit log");
  assert.equal(audit[1].detail.platform_admin.length, 36);

  assert.equal((await call("PATCH", `/platform/tenants/${made.body.tenant_id}`, { isActive: false }, root)).status, 200);
  assert.equal((await call("GET", "/units", null, owner.body.token)).status, 401, "a suspended company is locked out immediately");
  assert.equal((await call("POST", "/auth/login", { email: "owner@c.test", password: "a-brand-new-password" })).status, 401);
});

test("the app's database login can't touch platform admin accounts directly", async () => {
  const url = process.env.DATABASE_URL;
  const app = new pg.Client({ connectionString: url });
  await app.connect();
  try {
    await assert.rejects(() => app.query("SELECT * FROM platform_admins"), /permission denied/i);
    await app.query("BEGIN");
    await app.query("SELECT set_config('app.current_tenant_id', $1, true)", [TA]);
    await assert.rejects(() => app.query("UPDATE pcr_events SET note = 'x'"), /permission denied/i, "chart history is append-only for the app");
    await app.query("ROLLBACK");
  } finally {
    await app.end();
  }
});


test("driver eligibility upgrade preserves legacy MVOs and current/future Drivers, defaults others to No, and is repeatable", async () => {
  const a = await tokenFor("boss@a.test");
  const make = async (email, name, fieldLevel, canDrive) => {
    const body = { email, displayName: name, roles: ["crew"], fieldLevel, password: PW };
    if (canDrive !== undefined) body.canDrive = canDrive;
    const r = await call("POST", "/users", body, a);
    assert.equal(r.status, 201, JSON.stringify(r.body));
    return r.body;
  };
  const legacyMvo = await make("migration-mvo@a.test", "Legacy MVO", "mvo", false);
  const currentDriver = await make("migration-current@a.test", "Current EMT Driver", "emt", true);
  const scheduledDriver = await make("migration-scheduled@a.test", "Scheduled Medic Driver", "paramedic", true);
  const ordinaryEmt = await make("migration-ordinary@a.test", "Ordinary EMT", "emt", false);
  const currentUnit = (await call("POST", "/units", { designation: "Migration Current", capabilityLevel: "BLS" }, a)).body;
  assert.equal((await call("PUT", `/crew/${currentDriver.crew_member_id}/unit`, { unitId: currentUnit.unit_id, seatRole: "driver" }, a)).status, 200);
  const futureUnit = (await call("POST", "/units", { designation: "Migration Future", capabilityLevel: "BLS" }, a)).body;
  const startsAt = new Date(Date.now() + 72 * 3600000).toISOString();
  const endsAt = new Date(Date.now() + 84 * 3600000).toISOString();
  const futureShift = await call("POST", "/schedule", { crewMemberId: scheduledDriver.crew_member_id, unitId: futureUnit.unit_id, seatRole: "driver", startsAt, endsAt }, a);
  assert.equal(futureShift.status, 201, JSON.stringify(futureShift.body));

  // Simulate the pre-R18 schema, then execute the exact deployment SQL in a transaction.
  await admin.query("ALTER TABLE crew_members DROP COLUMN can_drive");
  await admin.query("BEGIN");
  try { await admin.query(UPGRADE_SQL); await admin.query("COMMIT"); }
  catch (e) { await admin.query("ROLLBACK"); throw e; }

  const flags = await q("SELECT user_id, can_drive FROM crew_members WHERE user_id = ANY($1::uuid[])", [[legacyMvo.user_id, currentDriver.user_id, scheduledDriver.user_id, ordinaryEmt.user_id]]);
  const byUser = new Map(flags.map((r) => [r.user_id, r.can_drive]));
  assert.equal(byUser.get(legacyMvo.user_id), true, "legacy MVO eligibility is preserved");
  assert.equal(byUser.get(currentDriver.user_id), true, "current Driver assignment is preserved");
  assert.equal(byUser.get(scheduledDriver.user_id), true, "future scheduled Driver assignment is preserved");
  assert.equal(byUser.get(ordinaryEmt.user_id), false, "other existing field staff safely default to No");

  await admin.query("UPDATE crew_members SET can_drive = FALSE WHERE user_id = $1", [legacyMvo.user_id]);
  await admin.query("BEGIN");
  try { await admin.query(UPGRADE_SQL); await admin.query("COMMIT"); }
  catch (e) { await admin.query("ROLLBACK"); throw e; }
  const again = (await q("SELECT can_drive FROM crew_members WHERE user_id = $1", [legacyMvo.user_id]))[0];
  assert.equal(again.can_drive, false, "repeat execution does not re-run first-install backfill over administrator choices");
});
