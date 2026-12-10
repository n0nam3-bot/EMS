import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import canonicalInspectionsRouter from "../routes/inspections.routes.js";
import legacyInspectionsRouter from "../backend_routes_inspections.js";

const serverPath = fileURLToPath(new URL("../server.js", import.meta.url));
const serverSource = await readFile(serverPath, "utf8");

test("legacy Inspections route path re-exports the canonical router instance", () => {
  assert.strictEqual(legacyInspectionsRouter, canonicalInspectionsRouter);
});

test("server imports the canonical Inspections route and preserves registration order", () => {
  assert.match(serverSource, /from ["']\.\/routes\/inspections\.routes\.js["']/);
  assert.doesNotMatch(serverSource, /from ["']\.\/backend_routes_inspections\.js["']/);

  const qa = serverSource.indexOf('app.use("/api", qaRoutes);');
  const inspections = serverSource.indexOf('app.use("/api", inspectionRoutes);');
  const facilities = serverSource.indexOf('app.use("/api", facilityRoutes);');
  const schedule = serverSource.indexOf('app.use("/api", scheduleRoutes);');
  assert.ok(qa >= 0 && qa < inspections && inspections < facilities && facilities < schedule,
    "Registration order must remain QA → Inspections → Facilities → Schedule");
});
