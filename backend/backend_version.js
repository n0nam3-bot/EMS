// Public, non-sensitive application version metadata.
// Root version.json is the single release authority; Vercel file tracing sees
// this static JSON import and includes the shared source file with the backend.
import versionAuthority from "../version.json" with { type: "json" };

const releaseId = versionAuthority?.version;
const releaseSequence = versionAuthority?.sequence;
const backendBuild = versionAuthority?.backend_build;

if (!/^EMS-[0-9]{4}$/.test(releaseId || "")
    || !Number.isInteger(releaseSequence)
    || releaseSequence < 1
    || releaseId !== `EMS-${String(releaseSequence).padStart(4, "0")}`
    || !Number.isInteger(backendBuild)
    || backendBuild < 1) {
  throw new Error("EMS version.json must contain a consistent version, sequence and positive backend_build.");
}

export const EMS_VERSION = Object.freeze({
  product: "EMS Dispatch & Operations",
  releaseId,
  releaseSequence,
  backendBuild,
});

export function publicEmsVersion(env = process.env) {
  const sourceCommit = /^[0-9a-f]{40}$/i.test(env.VERCEL_GIT_COMMIT_SHA || "")
    ? env.VERCEL_GIT_COMMIT_SHA.toLowerCase()
    : null;
  const channel = env.VERCEL_ENV || (env.VERCEL ? "vercel" : "local");
  return { ...EMS_VERSION, channel, sourceCommit };
}
