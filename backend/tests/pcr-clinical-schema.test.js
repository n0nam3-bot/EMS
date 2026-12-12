import test from "node:test";
import assert from "node:assert/strict";
import { UPGRADE_PCR_CLINICAL_SQL } from "../scripts/upgrade_pcr_clinical.js";

const sql = UPGRADE_PCR_CLINICAL_SQL.toLowerCase();

test("clinical record upgrade is idempotent and uses a tenant-bound parent foreign key", () => {
  assert.match(sql, /create table if not exists pcr_clinical_details/);
  assert.match(sql, /create table if not exists pcr_clinical_detail_events/);
  assert.match(sql, /unique \(pcr_id, tenant_id\)/);
  assert.match(sql, /foreign key \(pcr_id, tenant_id\)/);
  assert.match(sql, /foreign key \(updated_by_user_id, tenant_id\)/);
  assert.match(sql, /foreign key \(actor_user_id, tenant_id\)/);
});

test("both clinical tables force tenant RLS and the event log is append-only", () => {
  assert.equal((sql.match(/enable row level security/g) || []).length, 2);
  assert.equal((sql.match(/force row level security/g) || []).length, 2);
  assert.match(sql, /current_setting\('app.current_tenant_id'\)::uuid/);
  assert.match(sql, /revoke delete on pcr_clinical_details/);
  assert.match(sql, /revoke update, delete on pcr_clinical_detail_events/);
  assert.match(sql, /trg_pcr_clinical_details_finalized/);
  assert.match(sql, /trg_pcr_clinical_detail_events_finalized/);
  assert.match(sql, /prevent_finalized_pcr_child_change\(\)/);
});

test("revision history stores only hashes and metadata, not patient fields", () => {
  const eventsTable = sql.split("create table if not exists pcr_clinical_detail_events")[1].split("create index")[0];
  assert.match(eventsTable, /payload_sha256/);
  assert.match(eventsTable, /actor_user_id/);
  assert.doesNotMatch(eventsTable, /full_name|date_of_birth|allergies|clinical_narrative/);
});
