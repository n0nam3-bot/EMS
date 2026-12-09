// Incident-router API contract regression tests.
// Uses invented data and a disposable PostgreSQL/PostGIS database only.
// This suite deliberately exercises the HTTP routes (not only direct SQL/RLS checks).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "http";
import pg from "pg";
import { applyMigrations, ensureRuntimeRole } from "../migrate.js";

const ADMIN_URL = process.env.TEST_DATABASE_URL || "postgres://ems_app:dev_only_change_me@localhost:5432/ems_dispatch_test";
const RUNTIME_PASSWORD = "test_runtime_password";
const TENANT_A = "aaaaaaaa-1111-4111-8111-111111111111";
const TENANT_B = "bbbbbbbb-2222-4222-8222-222222222222";
const SUPERVISOR_A = "aaaaaaaa-1111-4111-8111-00000000a001";
const DISPATCHER_A = "aaaaaaaa-1111-4111-8111-00000000a002";
const SUPERVISOR_B = "bbbbbbbb-2222-4222-8222-00000000b001";

let server;
let base;
let admin;
let signSession;
const tokens = {};

async function call(method, route, body, token) {
  const response = await fetch(`${base}${route}`, {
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
    headers: response.headers,
  };
}

const query = async (sql, parameters = []) => (await admin.query(sql, parameters)).rows;

async function createIncident() {
  const result = await call("POST", "/incidents", {
    incidentType: "emergency_911",
    priority: "urgent",
    sceneAddress: "100 Demo Test Avenue",
    // Explicit invented coordinates keep this test independent of external geocoding.
    lat: 40.0,
    lon: -70.0,
    patientName: "Demo Patient",
    contactName: "Demo Caller",
    contactPhone: "555-0100",
    notes: "Invented incident-router regression fixture",
  }, tokens.supervisorA);
  assert.equal(result.status, 201, JSON.stringify(result.body));
  assert.ok(result.body?.incident_id, "incident creation must return an incident ID");
  return result.body.incident_id;
}

before(async () => {
  admin = new pg.Client({ connectionString: ADMIN_URL });
  await admin.connect();
  // This test runner is configured with --test-concurrency=1. Never point
  // TEST_DATABASE_URL at production or a database containing valuable data.
  await admin.query("DROP SCHEMA public CASCADE");
  await admin.query("CREATE SCHEMA public");
  await applyMigrations(admin, "./migrations");
  await ensureRuntimeRole(admin, RUNTIME_PASSWORD);

  for (const [tenantId, name] of [[TENANT_A, "Demo Company A"], [TENANT_B, "Demo Company B"]]) {
    await admin.query(
      "INSERT INTO tenants (tenant_id, legal_name, display_name, regulatory_state, regulatory_region, encryption_key_ref) VALUES ($1,$2,$2,'NY','demo','demo-key-ref')",
      [tenantId, name],
    );
    await admin.query(
      "INSERT INTO protocol_sets (tenant_id, issuing_authority, version_label, effective_from) VALUES ($1,'Demo Authority','demo-v1',CURRENT_DATE)",
      [tenantId],
    );
  }

  for (const [userId, tenantId, role, email] of [
    [SUPERVISOR_A, TENANT_A, "supervisor", "supervisor-a@demo.test"],
    [DISPATCHER_A, TENANT_A, "dispatcher", "dispatcher-a@demo.test"],
    [SUPERVISOR_B, TENANT_B, "supervisor", "supervisor-b@demo.test"],
  ]) {
    await admin.query(
      "INSERT INTO users (user_id, tenant_id, email, display_name, role) VALUES ($1,$2,$3,$3,$4)",
      [userId, tenantId, email, role],
    );
  }

  process.env.DATABASE_URL = ADMIN_URL.replace(/\/\/[^@]+@/, `//ems_app_runtime:${RUNTIME_PASSWORD}@`);
  process.env.SESSION_SECRET = "incident-router-api-test-secret-at-least-32-characters";
  process.env.VERCEL = "1";
  ({ signSession } = await import("../backend_auth.js"));
  const { default: app } = await import("../server.js");
  server = http.createServer(app).listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
  tokens.supervisorA = signSession({ userId: SUPERVISOR_A, tenantId: TENANT_A }).token;
  tokens.dispatcherA = signSession({ userId: DISPATCHER_A, tenantId: TENANT_A }).token;
  tokens.supervisorB = signSession({ userId: SUPERVISOR_B, tenantId: TENANT_B }).token;
});

after(async () => {
  if (server?.listening) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await admin?.end();
});

test("incident detail, mutual-aid grants, redaction, audit and revocation remain enforced by the API", async () => {
  const incidentId = await createIncident();

  const ownerDetail = await call("GET", `/incidents/${incidentId}`, undefined, tokens.supervisorA);
  assert.equal(ownerDetail.status, 200);
  assert.equal(ownerDetail.body.patient_name, "Demo Patient");
  assert.equal(ownerDetail.body.contact_name, "Demo Caller");

  const missingDetail = await call("GET", "/incidents/00000000-0000-4000-8000-000000000000", undefined, tokens.supervisorA);
  assert.equal(missingDetail.status, 404);
  const beforeGrant = await call("GET", `/incidents/${incidentId}`, undefined, tokens.supervisorB);
  assert.equal(beforeGrant.status, 404, "an unrelated tenant cannot retrieve an incident without a grant");

  const deniedGrant = await call("POST", "/mutual-aid/grants", {
    assistingTenantId: TENANT_B,
    incidentId,
    reason: "Demo mutual-aid API regression",
    expiresInHours: 4,
  }, tokens.dispatcherA);
  assert.equal(deniedGrant.status, 403, "dispatchers cannot create mutual-aid grants");
  const deniedAudit = await query(
    "SELECT audit_id FROM audit_log WHERE tenant_id = $1 AND actor_user_id = $2 AND action = 'denied' AND table_name = 'api'",
    [TENANT_A, DISPATCHER_A],
  );
  assert.ok(deniedAudit.length > 0, "a role-denied grant attempt must be audited");

  const tooLong = await call("POST", "/mutual-aid/grants", {
    assistingTenantId: TENANT_B,
    incidentId,
    reason: "Demo duration cap regression",
    expiresInHours: 73,
  }, tokens.supervisorA);
  assert.equal(tooLong.status, 400, "the API must reject a mutual-aid grant longer than 72 hours");

  const granted = await call("POST", "/mutual-aid/grants", {
    assistingTenantId: TENANT_B,
    incidentId,
    reason: "Demo mutual-aid API regression",
    expiresInHours: 4,
  }, tokens.supervisorA);
  assert.equal(granted.status, 201, JSON.stringify(granted.body));
  assert.ok(granted.body?.link_id, "successful grant must return its link ID");

  const sharedDetail = await call("GET", `/incidents/${incidentId}`, undefined, tokens.supervisorB);
  assert.equal(sharedDetail.status, 200);
  assert.equal(sharedDetail.body.patient_name, null, "shared incident detail must redact patient identity");
  assert.equal(sharedDetail.body.contact_name, null, "shared incident detail must redact caller identity");
  assert.equal(sharedDetail.body.contact_phone, null, "shared incident detail must redact caller contact information");

  const sharedAudit = await query(
    "SELECT action, table_name, record_id, detail FROM audit_log WHERE tenant_id = $1 AND actor_user_id = $2 AND action = 'view' AND table_name = 'incidents' AND record_id = $3",
    [TENANT_B, SUPERVISOR_B, incidentId],
  );
  assert.ok(sharedAudit.length > 0, "viewing a shared incident must create an audit entry");
  assert.equal(sharedAudit.at(-1).detail?.via, "mutual_aid");

  const sharedList = await call("GET", "/incidents", undefined, tokens.supervisorB);
  assert.equal(sharedList.status, 200);
  const sharedRow = sharedList.body.find((row) => row.incident_id === incidentId);
  assert.ok(sharedRow, "an active grant must expose the incident in the assisting tenant's board");
  assert.equal(sharedRow.patient_name, null, "the list route must apply the same identity redaction");
  const sharedListAudit = await query(
    "SELECT audit_id FROM audit_log WHERE tenant_id = $1 AND actor_user_id = $2 AND action = 'view' AND table_name = 'incidents' AND record_id = $3 AND detail->>'list' = 'true'",
    [TENANT_B, SUPERVISOR_B, incidentId],
  );
  assert.ok(sharedListAudit.length > 0, "viewing a shared incident in the board must be audited");

  const deniedRevoke = await call("POST", `/mutual-aid/grants/${granted.body.link_id}/revoke`, {}, tokens.dispatcherA);
  assert.equal(deniedRevoke.status, 403, "dispatchers cannot revoke mutual-aid grants");
  const deniedRevokeAudit = await query(
    "SELECT audit_id FROM audit_log WHERE tenant_id = $1 AND actor_user_id = $2 AND action = 'denied' AND table_name = 'api' AND detail->>'path' LIKE '%/revoke'",
    [TENANT_A, DISPATCHER_A],
  );
  assert.ok(deniedRevokeAudit.length > 0, "a role-denied revoke attempt must be audited");

  const otherTenantRevoke = await call("POST", `/mutual-aid/grants/${granted.body.link_id}/revoke`, {}, tokens.supervisorB);
  assert.equal(otherTenantRevoke.status, 404, "the assisting tenant cannot revoke the owner's grant");

  const revoked = await call("POST", `/mutual-aid/grants/${granted.body.link_id}/revoke`, {}, tokens.supervisorA);
  assert.equal(revoked.status, 200, JSON.stringify(revoked.body));
  assert.equal(revoked.body.status, "revoked");
  const afterRevoke = await call("GET", `/incidents/${incidentId}`, undefined, tokens.supervisorB);
  assert.equal(afterRevoke.status, 404, "revocation must remove incident access immediately");
});
