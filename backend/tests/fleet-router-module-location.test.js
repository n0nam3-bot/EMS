// The canonical Fleet route and its old path alias must resolve to one router.
// Lock the Express composition position while the module path changes.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import canonicalFleetRouter from "../routes/fleet.routes.js";
import legacyFleetRouter from "../backend_routes_fleet.js";

const serverPath = fileURLToPath(new URL("../server.js", import.meta.url));
const serverSource = await readFile(serverPath, "utf8");

test("legacy Fleet route path re-exports the canonical router instance", () => {
  assert.strictEqual(legacyFleetRouter, canonicalFleetRouter);
});

test("server imports the canonical Fleet route and preserves its registration position", () => {
  assert.match(serverSource, /from ["']\.\/routes\/fleet\.routes\.js["']/);
  assert.doesNotMatch(serverSource, /from ["']\.\/backend_routes_fleet\.js["']/);
  const schedule = serverSource.indexOf('app.use("/api", scheduleRoutes);');
  const fleet = serverSource.indexOf('app.use("/api", fleetRoutes);');
  const reports = serverSource.indexOf('app.use("/api", reportRoutes);');
  assert.ok(schedule >= 0 && schedule < fleet && fleet < reports,
    "Fleet routes must remain after schedule and before reports");
});
