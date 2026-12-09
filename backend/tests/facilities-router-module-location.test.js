import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import canonicalFacilitiesRouter from "../routes/facilities.routes.js";
import legacyFacilitiesRouter from "../backend_routes_facilities.js";

const serverPath = fileURLToPath(new URL("../server.js", import.meta.url));
const serverSource = await readFile(serverPath, "utf8");

test("legacy Facilities route path re-exports the canonical router instance", () => {
  assert.strictEqual(legacyFacilitiesRouter, canonicalFacilitiesRouter);
});

test("server imports the canonical Facilities route and preserves registration order", () => {
  assert.match(serverSource, /from ["']\.\/routes\/facilities\.routes\.js["']/);
  assert.doesNotMatch(serverSource, /from ["']\.\/backend_routes_facilities\.js["']/);

  const inspections = serverSource.indexOf('app.use("/api", inspectionRoutes);');
  const facilities = serverSource.indexOf('app.use("/api", facilityRoutes);');
  const schedule = serverSource.indexOf('app.use("/api", scheduleRoutes);');
  assert.ok(inspections >= 0 && inspections < facilities && facilities < schedule,
    "Facilities must remain registered after Inspections and before Schedule");
});
