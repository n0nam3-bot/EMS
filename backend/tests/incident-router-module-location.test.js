// The canonical route module and its legacy alias must resolve to one router.
// Also lock the Express composition contract while the module path changes.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import canonicalIncidentRouter from "../routes/incidents.routes.js";
import legacyIncidentRouter from "../backend_routes_example.js";

const serverPath = fileURLToPath(new URL("../server.js", import.meta.url));
const serverSource = await readFile(serverPath, "utf8");

test("legacy incident-router path re-exports the canonical router instance", () => {
  assert.strictEqual(legacyIncidentRouter, canonicalIncidentRouter);
});

test("server imports the canonical route and preserves /api registration order", () => {
  assert.match(serverSource, /from ["']\.\/routes\/incidents\.routes\.js["']/);
  assert.doesNotMatch(serverSource, /from ["']\.\/backend_routes_example\.js["']/);
  const auth = serverSource.indexOf('app.use("/api", authRoutes);');
  const platform = serverSource.indexOf('app.use("/api", platformRoutes);');
  const incidents = serverSource.indexOf('app.use("/api", incidentRoutes);');
  const admin = serverSource.indexOf('app.use("/api", adminRoutes);');
  assert.ok(auth >= 0 && auth < platform && platform < incidents && incidents < admin,
    "incident routes must remain after auth/platform and before agency administration");
});
