// The canonical Units route and its old path alias must resolve to one router.
// Preserve the Express composition position after location and before compliance.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import canonicalUnitsRouter from "../routes/units.routes.js";
import legacyUnitsRouter from "../backend_routes_units.js";

const serverPath = fileURLToPath(new URL("../server.js", import.meta.url));
const serverSource = await readFile(serverPath, "utf8");

test("legacy Units route path re-exports the canonical router instance", () => {
  assert.strictEqual(legacyUnitsRouter, canonicalUnitsRouter);
});

test("server imports the canonical Units route and preserves its registration position", () => {
  assert.match(serverSource, /from ["']\.\/routes\/units\.routes\.js["']/);
  assert.doesNotMatch(serverSource, /from ["']\.\/backend_routes_units\.js["']/);
  const location = serverSource.indexOf('app.use("/api", locationRoutes);');
  const units = serverSource.indexOf('app.use("/api", unitRoutes);');
  const compliance = serverSource.indexOf('app.use("/api", complianceRoutes);');
  assert.ok(location >= 0 && location < units && units < compliance,
    "Units routes must remain after location and before compliance");
});
