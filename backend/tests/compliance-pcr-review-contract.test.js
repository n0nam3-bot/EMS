import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const routePath = fileURLToPath(new URL("../backend_routes_compliance.js", import.meta.url));
const routeSource = await readFile(routePath, "utf8");

test("Compliance keeps PCR Review as a read-only, reviewer-gated GET route", () => {
  assert.match(routeSource, /router\.use\(requireAuth\)/);
  assert.match(routeSource, /const REVIEWERS = requireRole\("qa_qi", "compliance_officer", "read_only_auditor"\)/);
  assert.match(routeSource, /router\.get\("\/pcr-review", REVIEWERS,/);
  assert.doesNotMatch(routeSource, /router\.(?:post|put|patch|delete)\(\s*["']\/pcr-review["']/i);
  assert.match(routeSource, /auditView\(client, req\.user, "patient_care_records", null, \{ list: true \}\)/);
  assert.match(routeSource, /withTenant\(req\.user\.tenantId/);
});

test("PCR Review evaluates the completeness function once per pending chart", () => {
  const queryStart = routeSource.indexOf("const r = await client.query(`");
  assert.notEqual(queryStart, -1, "PCR Review query must exist");
  const queryEnd = routeSource.indexOf("`);", queryStart);
  assert.notEqual(queryEnd, -1, "PCR Review query must be a closed template string");
  const sql = routeSource.slice(queryStart, queryEnd);

  assert.match(sql, /LEFT JOIN LATERAL/);
  assert.equal((sql.match(/pcr_completeness_check\s*\(/g) ?? []).length, 1);
  assert.match(sql, /count\(\*\) FILTER \(WHERE check_result\.passed\)/);
  assert.match(sql, /count\(\*\) AS total/);
  assert.match(sql, /array_agg\(check_result\.check_name\) FILTER \(WHERE NOT check_result\.passed\)/);
  assert.match(sql, /completeness\.passed, completeness\.total, completeness\.failed/);
});

test("stale Compliance comments no longer claim the existing PCR Review route is missing", () => {
  assert.doesNotMatch(routeSource, /Deliberately does NOT cover PCR Review/);
  assert.doesNotMatch(routeSource, /PCR Review needs pcr_completeness_check.*isn't done yet/);
  assert.match(routeSource, /Investigations remains unavailable because no backing table exists/);
});
