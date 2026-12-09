// The canonical Schedule route and its old path alias must resolve to one router.
// Lock the Express composition position while the module path changes.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import canonicalScheduleRouter from "../routes/schedule.routes.js";
import legacyScheduleRouter from "../backend_routes_schedule.js";

const serverPath = fileURLToPath(new URL("../server.js", import.meta.url));
const serverSource = await readFile(serverPath, "utf8");

test("legacy Schedule route path re-exports the canonical router instance", () => {
  assert.strictEqual(legacyScheduleRouter, canonicalScheduleRouter);
});

test("server imports the canonical Schedule route and preserves its registration position", () => {
  assert.match(serverSource, /from ["']\.\/routes\/schedule\.routes\.js["']/);
  assert.doesNotMatch(serverSource, /from ["']\.\/backend_routes_schedule\.js["']/);
  const facilities = serverSource.indexOf('app.use("/api", facilityRoutes);');
  const schedule = serverSource.indexOf('app.use("/api", scheduleRoutes);');
  const fleet = serverSource.indexOf('app.use("/api", fleetRoutes);');
  const reports = serverSource.indexOf('app.use("/api", reportRoutes);');
  assert.ok(facilities >= 0 && facilities < schedule && schedule < fleet && fleet < reports,
    "Schedule routes must remain after facilities and before Fleet and reports");
});
