import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, createVerify } from "node:crypto";
import { createReleaseManagerClient, isPublishedReceipt } from "../platform_release_manager.js";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const privatePem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
const env = {
  EMS_RELEASE_GITHUB_APP_ID: "123456",
  EMS_RELEASE_GITHUB_APP_INSTALLATION_ID: "987654",
  EMS_RELEASE_GITHUB_APP_PRIVATE_KEY: privatePem,
};
const receipt = (releaseId = "EMS-0011", overrides = {}) => ({
  project_id: "n0nam3-bot/ems",
  release_id: releaseId,
  release_sequence: Number(releaseId.slice(-4)),
  archive_sha256: "a".repeat(64),
  preflight: "passed_backend_postgis_web_tests_and_production_build",
  requires_database: false,
  published_at_utc: "2026-12-07T12:00:00.000Z",
  title: "Release manager",
  ...overrides,
});
const json = (body, status = 200) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

function tokenFromHeader(headers) {
  const token = headers.Authorization.slice("Bearer ".length);
  const [header, payload, signature] = token.split(".");
  const verify = createVerify("RSA-SHA256");
  verify.update(`${header}.${payload}`);
  verify.end();
  assert.equal(verify.verify(publicKey, Buffer.from(signature, "base64url")), true, "the app JWT is signed by the configured private key");
  return { header: JSON.parse(Buffer.from(header, "base64url")), payload: JSON.parse(Buffer.from(payload, "base64url")) };
}

test("release receipts are accepted only when project, identity, hash, preflight and no-DDL fields match", () => {
  assert.equal(isPublishedReceipt(receipt(), "EMS-0011"), true);
  assert.equal(isPublishedReceipt(receipt("EMS-0008"), "EMS-0011"), false);
  assert.equal(isPublishedReceipt(receipt("EMS-0011", { requires_database: true }), "EMS-0011"), false);
  assert.equal(isPublishedReceipt(receipt("EMS-0011", { preflight: "failed" }), "EMS-0011"), false);
  assert.equal(isPublishedReceipt(receipt("EMS-0011", { archive_sha256: "not-a-hash" }), "EMS-0011"), false);
  assert.equal(isPublishedReceipt(receipt("EMS-0011", { project_id: "some/other-repo" }), "EMS-0011"), false);
});

test("release catalog sorts published releases and ignores missing receipts", async () => {
  const calls = [];
  const fetchImpl = async (url, options = {}) => {
    calls.push({ url: String(url), options });
    if (String(url).includes("/access_tokens")) {
      const jwt = tokenFromHeader(options.headers);
      assert.equal(jwt.payload.iss, "123456");
      assert.equal(jwt.header.alg, "RS256");
      assert.deepEqual(JSON.parse(options.body), { repositories: ["EMS"], permissions: { contents: "write" } });
      return json({ token: "installation-token" });
    }
    if (String(url).endsWith("/contents/releases?ref=main")) {
      return json([
        { name: "EMS-0010", type: "dir" },
        { name: "EMS-0011", type: "dir" },
        { name: "EMS-9999", type: "dir" },
        { name: "notes", type: "dir" },
      ]);
    }
    if (String(url).includes("EMS-0011/deployment-receipt.json")) {
      return json({ encoding: "base64", content: Buffer.from(JSON.stringify(receipt("EMS-0011"))).toString("base64") });
    }
    if (String(url).includes("EMS-0010/deployment-receipt.json")) {
      return json({ encoding: "base64", content: Buffer.from(JSON.stringify(receipt("EMS-0010", { title: "Dispatch capability validation" }))).toString("base64") });
    }
    if (String(url).includes("EMS-9999/deployment-receipt.json")) return json({ message: "Not Found" }, 404);
    throw new Error(`Unexpected request: ${url}`);
  };
  const client = createReleaseManagerClient({ env, fetchImpl, now: () => Date.parse("2026-12-07T12:01:00Z") });
  const result = await client.listPublishedReleases();
  assert.equal(result.length, 2);
  assert.deepEqual(result.map((release) => release.releaseId), ["EMS-0011", "EMS-0010"]);
  assert.deepEqual(result.map((release) => release.releaseSequence), [11, 10]);
  assert.ok(result.every((release) => release.deployable));
  assert.ok(calls.every((call) => call.options.headers.Authorization === "Bearer installation-token" || call.url.includes("/access_tokens")));
  assert.equal(calls[0].options.headers["X-GitHub-Api-Version"], "2026-03-10");
});

test("deployment dispatch is constrained to an EMS release and carries the platform actor", async () => {
  const calls = [];
  const fetchImpl = async (url, options = {}) => {
    calls.push({ url: String(url), options });
    if (String(url).includes("/access_tokens")) return json({ token: "installation-token" });
    return { ok: true, status: 204, json: async () => null };
  };
  const client = createReleaseManagerClient({ env, fetchImpl });
  const result = await client.dispatchDeployment("EMS-0011", "11111111-2222-4333-8444-555555555555");
  assert.equal(result.queued, true);
  assert.equal(result.scope, "shared");
  const dispatch = calls.at(-1);
  assert.match(dispatch.url, /\/repos\/n0nam3-bot\/EMS\/dispatches$/);
  assert.deepEqual(JSON.parse(dispatch.options.body), {
    event_type: "ems-release-deploy",
    client_payload: { release_id: "EMS-0011", platform_admin_id: "11111111-2222-4333-8444-555555555555" },
  });
  await assert.rejects(() => client.dispatchDeployment("main", "11111111-2222-4333-8444-555555555555"), { code: "EMS_RELEASE_INVALID_ID" });
  await assert.rejects(() => client.dispatchDeployment("EMS-0011", "not-a-platform-id"), { code: "EMS_RELEASE_INVALID_ACTOR" });
});

test("missing GitHub App configuration fails closed with a setup-specific error", async () => {
  const client = createReleaseManagerClient({ env: {} });
  await assert.rejects(() => client.listPublishedReleases(), { code: "EMS_RELEASE_MANAGER_NOT_CONFIGURED" });
});
