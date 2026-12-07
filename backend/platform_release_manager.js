import { createSign } from "node:crypto";

const REPOSITORY = "n0nam3-bot/EMS";
const API_ROOT = "https://api.github.com";
const API_VERSION = "2026-03-10";
const RELEASE_ID_RE = /^EMS-(\d{4})$/;
const SHA256_RE = /^[a-f0-9]{64}$/i;
const PREFLIGHT_OK = "passed_backend_postgis_web_tests_and_production_build";

export class ReleaseManagerError extends Error {
  constructor(message, code = "EMS_RELEASE_MANAGER_ERROR") {
    super(message);
    this.name = "ReleaseManagerError";
    this.code = code;
  }
}

function encode(value) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function readConfiguration(env) {
  const appId = String(env.EMS_RELEASE_GITHUB_APP_ID || "").trim();
  const installationId = String(env.EMS_RELEASE_GITHUB_APP_INSTALLATION_ID || "").trim();
  const privateKey = String(env.EMS_RELEASE_GITHUB_APP_PRIVATE_KEY || "").replace(/\\n/g, "\n").trim();
  if (!/^\d+$/.test(appId) || !/^\d+$/.test(installationId) || !/-----BEGIN (?:RSA )?PRIVATE KEY-----/.test(privateKey)) {
    throw new ReleaseManagerError("Release Manager integration is not configured.", "EMS_RELEASE_MANAGER_NOT_CONFIGURED");
  }
  return { appId, installationId, privateKey };
}

function appJwt({ appId, privateKey, now }) {
  const issuedAt = Math.floor(now() / 1000) - 60;
  const header = encode({ alg: "RS256", typ: "JWT" });
  const payload = encode({ iat: issuedAt, exp: issuedAt + 8 * 60, iss: appId });
  const content = `${header}.${payload}`;
  const signer = createSign("RSA-SHA256");
  signer.update(content);
  signer.end();
  return `${content}.${signer.sign(privateKey).toString("base64url")}`;
}

function isPublishedReceipt(receipt, releaseId) {
  const match = RELEASE_ID_RE.exec(releaseId);
  return Boolean(
    match && receipt &&
    String(receipt.project_id || "").toLowerCase() === REPOSITORY.toLowerCase() &&
    receipt.release_id === releaseId &&
    Number(receipt.release_sequence) === Number(match[1]) &&
    SHA256_RE.test(String(receipt.archive_sha256 || "")) &&
    receipt.preflight === PREFLIGHT_OK &&
    receipt.requires_database === false &&
    typeof receipt.published_at_utc === "string" && Number.isFinite(Date.parse(receipt.published_at_utc)) &&
    typeof receipt.title === "string" && receipt.title.trim().length > 0
  );
}

export function createReleaseManagerClient({ env = process.env, fetchImpl = fetch, now = Date.now } = {}) {
  async function getInstallationToken() {
    const config = readConfiguration(env);
    const jwt = appJwt({ ...config, now });
    const response = await fetchImpl(`${API_ROOT}/app/installations/${config.installationId}/access_tokens`, {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${jwt}`,
        "X-GitHub-Api-Version": API_VERSION,
        "Content-Type": "application/json",
        "User-Agent": "EMS-Release-Manager",
      },
      body: JSON.stringify({
        repositories: ["EMS"],
        permissions: { contents: "write" },
      }),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok || typeof body?.token !== "string") {
      throw new ReleaseManagerError("GitHub App authentication failed. Check the Release Manager installation and permissions.", "EMS_RELEASE_GITHUB_AUTH_FAILED");
    }
    return body.token;
  }

  async function githubRequest(token, path, options = {}) {
    const response = await fetchImpl(`${API_ROOT}${path}`, {
      ...options,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": API_VERSION,
        "Content-Type": "application/json",
        "User-Agent": "EMS-Release-Manager",
        ...(options.headers || {}),
      },
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      const code = response.status === 404 ? "EMS_RELEASE_GITHUB_NOT_FOUND" : "EMS_RELEASE_GITHUB_REQUEST_FAILED";
      throw new ReleaseManagerError("GitHub could not complete the requested release operation.", code);
    }
    return body;
  }

  async function listPublishedReleases() {
    const token = await getInstallationToken();
    const entries = await githubRequest(token, `/repos/${REPOSITORY}/contents/releases?ref=main`);
    if (!Array.isArray(entries)) throw new ReleaseManagerError("The EMS release catalog could not be read.", "EMS_RELEASE_CATALOG_INVALID");

    const directories = entries
      .filter((entry) => entry?.type === "dir" && RELEASE_ID_RE.test(entry.name || ""))
      .sort((a, b) => Number(RELEASE_ID_RE.exec(b.name)[1]) - Number(RELEASE_ID_RE.exec(a.name)[1]));

    const releases = [];
    for (const directory of directories) {
      try {
        const file = await githubRequest(token, `/repos/${REPOSITORY}/contents/releases/${directory.name}/deployment-receipt.json?ref=main`);
        if (file?.encoding !== "base64" || typeof file.content !== "string") continue;
        const receipt = JSON.parse(Buffer.from(file.content.replace(/\s/g, ""), "base64").toString("utf8"));
        if (!isPublishedReceipt(receipt, directory.name)) continue;
        releases.push({
          releaseId: receipt.release_id,
          releaseSequence: Number(receipt.release_sequence),
          title: receipt.title,
          publishedAt: receipt.published_at_utc,
          archiveSha256: receipt.archive_sha256.toLowerCase(),
          deployable: true,
          requiresDatabase: false,
        });
      } catch (error) {
        if (error?.code === "EMS_RELEASE_GITHUB_NOT_FOUND") continue;
        throw error;
      }
    }
    return releases;
  }

  async function dispatchDeployment(releaseId, requestedBy) {
    if (!RELEASE_ID_RE.test(String(releaseId || ""))) {
      throw new ReleaseManagerError("Select a valid published EMS release.", "EMS_RELEASE_INVALID_ID");
    }
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(requestedBy || ""))) {
      throw new ReleaseManagerError("The platform administrator identity is unavailable.", "EMS_RELEASE_INVALID_ACTOR");
    }
    const token = await getInstallationToken();
    const response = await fetchImpl(`${API_ROOT}/repos/${REPOSITORY}/dispatches`, {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": API_VERSION,
        "Content-Type": "application/json",
        "User-Agent": "EMS-Release-Manager",
      },
      body: JSON.stringify({
        event_type: "ems-release-deploy",
        client_payload: {
          release_id: releaseId,
          platform_admin_id: String(requestedBy),
        },
      }),
    });
    if (!response.ok) {
      throw new ReleaseManagerError("GitHub did not queue the production deployment. Check the protected deployment workflow and the GitHub App Contents: write permission.", "EMS_RELEASE_DISPATCH_FAILED");
    }
    return {
      queued: true,
      releaseId,
      scope: "shared",
      workflowUrl: `https://github.com/${REPOSITORY}/actions/workflows/deploy-release.yml`,
    };
  }

  return { listPublishedReleases, dispatchDeployment };
}

export { isPublishedReceipt, PREFLIGHT_OK };
