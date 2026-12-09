import { test } from "node:test";
import assert from "node:assert/strict";
import versionAuthority from "../../version.json" with { type: "json" };
import { EMS_VERSION, publicEmsVersion } from "../backend_version.js";

test("root version.json is the single validated EMS application-version authority", () => {
  assert.match(versionAuthority.version, /^EMS-[0-9]{4}$/);
  assert.equal(versionAuthority.sequence, Number(versionAuthority.version.slice(4)));
  assert.ok(Number.isInteger(versionAuthority.backend_build) && versionAuthority.backend_build > 0);
  assert.equal(EMS_VERSION.releaseId, versionAuthority.version);
  assert.equal(EMS_VERSION.releaseSequence, versionAuthority.sequence);
  assert.equal(EMS_VERSION.backendBuild, versionAuthority.backend_build);
  assert.equal(EMS_VERSION.product, "EMS Dispatch & Operations");
});

test("public version adds deployment metadata without exposing tenant or patient data", () => {
  const payload = publicEmsVersion({
    VERCEL_ENV: "production",
    VERCEL_GIT_COMMIT_SHA: "a".repeat(40),
  });
  assert.equal(payload.releaseId, versionAuthority.version);
  assert.equal(payload.releaseSequence, versionAuthority.sequence);
  assert.equal(payload.backendBuild, versionAuthority.backend_build);
  assert.equal(payload.channel, "production");
  assert.equal(payload.sourceCommit, "a".repeat(40));
  assert.equal("tenant_id" in payload, false);
  assert.equal("patient" in payload, false);
});
