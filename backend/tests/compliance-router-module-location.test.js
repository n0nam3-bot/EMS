// The canonical Compliance route and legacy path must resolve to one router.
// Preserve the established /api registration order after Units and before PCR.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import canonicalComplianceRouter from "../routes/compliance.routes.js";
import legacyComplianceRouter from "../backend_routes_compliance.js";

const serverPath = fileURLToPath(new URL("../server.js", import.meta.url));
const serverSource = await readFile(serverPath, "utf8");

test("legacy Compliance route path re-exports the canonical router instance", () => {
  assert.strictEqual(legacyComplianceRouter, canonicalComplianceRouter);
});

test("server imports the canonical Compliance route and preserves registration order", () => {
  assert.match(serverSource, /from ["']\.\/routes\/compliance\.routes\.js["']/);
  assert.doesNotMatch(serverSource, /from ["']\.\/backend_routes_compliance\.js["']/);
  const units = serverSource.indexOf('app.use("/api", unitRoutes);');
  const compliance = serverSource.indexOf('app.use("/api", complianceRoutes);');
  const pcr = serverSource.indexOf('app.use("/api", pcrRoutes);');
  assert.ok(units >= 0 && units < compliance && compliance < pcr,
    "Compliance routes must remain after Units and before PCR");
});
