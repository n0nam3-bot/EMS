// Public, non-sensitive application version metadata.
// Bump releaseId/releaseSequence in each application release; keep backendBuild
// independent so customers can distinguish an app release from a backend marker.
export const EMS_VERSION = Object.freeze({
  product: "EMS Dispatch & Operations",
  releaseId: "EMS-0012",
  releaseSequence: 12,
  backendBuild: 20,
});

export function publicEmsVersion(env = process.env) {
  const sourceCommit = /^[0-9a-f]{40}$/i.test(env.VERCEL_GIT_COMMIT_SHA || "")
    ? env.VERCEL_GIT_COMMIT_SHA.toLowerCase()
    : null;
  const channel = env.VERCEL_ENV || (env.VERCEL ? "vercel" : "local");
  return {
    ...EMS_VERSION,
    channel,
    sourceCommit,
  };
}
