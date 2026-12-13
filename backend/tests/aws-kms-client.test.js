import test from "node:test";
import assert from "node:assert/strict";
import {
  AwsKmsConfigurationError,
  AwsKmsRequestError,
  parseCustomerKmsKeyArn,
  kmsJsonRequest,
  describeCustomerManagedSymmetricKey,
  generateKmsDataKey,
  decryptKmsDataKey,
  awsKmsConfigurationStatus,
} from "../backend_aws_kms.js";

const KEY_ARN = "arn:aws:kms:us-east-1:123456789012:key/123e4567-e89b-12d3-a456-426614174000";
const TENANT_ID = "da111111-1111-4111-8111-111111111111";
const BASE_ENV = {
  AWS_REGION: "us-east-1",
  AWS_ACCESS_KEY_ID: "AKIAEXAMPLEEMS",
  AWS_SECRET_ACCESS_KEY: "test-secret-never-real",
};
const encryptedBlob = Buffer.alloc(80, 0x5a);
const plainDataKey = Buffer.alloc(32, 0x42);

function response(payload, ok = true) {
  return { ok, async json() { return payload; } };
}

test("accepts only immutable KMS key ARNs, not aliases or malformed identifiers", () => {
  assert.equal(parseCustomerKmsKeyArn(KEY_ARN).arn, KEY_ARN);
  assert.equal(parseCustomerKmsKeyArn("arn:aws:kms:us-east-1:123456789012:alias/ems"), null);
  assert.equal(parseCustomerKmsKeyArn("not-an-arn"), null);
  assert.equal(parseCustomerKmsKeyArn("arn:aws:kms:us-east-1:123456789012:key/not-a-uuid"), null);
});

test("fails closed when AWS credentials or required temporary session token are missing", async () => {
  await assert.rejects(() => kmsJsonRequest("DescribeKey", { KeyId: KEY_ARN }, { env: { AWS_REGION: "us-east-1" } }), AwsKmsConfigurationError);
  await assert.rejects(() => kmsJsonRequest("DescribeKey", { KeyId: KEY_ARN }, { env: { ...BASE_ENV, AWS_ACCESS_KEY_ID: "ASIAEXAMPLE" } }), /AWS_SESSION_TOKEN/);
  assert.equal(awsKmsConfigurationStatus({ ...BASE_ENV, AWS_SESSION_TOKEN: "session" }).configured, true);
  assert.equal(awsKmsConfigurationStatus({ ...BASE_ENV, AWS_ACCESS_KEY_ID: "ASIAEXAMPLE" }).configured, false);
});

test("signs AWS KMS JSON requests with session token when temporary credentials are used", async () => {
  let request;
  const payload = await kmsJsonRequest("DescribeKey", { KeyId: KEY_ARN }, {
    env: { ...BASE_ENV, AWS_ACCESS_KEY_ID: "ASIAEXAMPLE", AWS_SESSION_TOKEN: "temporary-session-token" },
    now: new Date("2026-12-12T12:00:00.000Z"),
    fetchImpl: async (url, options) => { request = { url, options }; return response({ KeyMetadata: { Arn: KEY_ARN } }); },
  });
  assert.equal(payload.KeyMetadata.Arn, KEY_ARN);
  assert.equal(request.url, "https://kms.us-east-1.amazonaws.com/");
  assert.equal(request.options.headers["x-amz-security-token"], "temporary-session-token");
  assert.match(request.options.headers.authorization, /AWS4-HMAC-SHA256 Credential=ASIAEXAMPLE\//);
});

test("accepts only enabled customer-managed symmetric keys tagged for the authenticated tenant", async () => {
  const result = await describeCustomerManagedSymmetricKey(KEY_ARN, {
    tenantId: TENANT_ID,
    env: BASE_ENV,
    fetchImpl: async (_url, options) => {
      const action = options.headers["x-amz-target"];
      if (action === "TrentService.DescribeKey") {
        return response({ KeyMetadata: {
          Arn: KEY_ARN, KeyManager: "CUSTOMER", KeySpec: "SYMMETRIC_DEFAULT",
          KeyUsage: "ENCRYPT_DECRYPT", KeyState: "Enabled",
        } });
      }
      assert.equal(action, "TrentService.ListResourceTags");
      return response({ Tags: [{ TagKey: "EMS-Tenant-Id", TagValue: TENANT_ID }] });
    },
  });
  assert.equal(result.keyArn, KEY_ARN);
  await assert.rejects(() => describeCustomerManagedSymmetricKey(KEY_ARN, {
    tenantId: TENANT_ID,
    env: BASE_ENV,
    fetchImpl: async (_url, options) => options.headers["x-amz-target"] === "TrentService.DescribeKey"
      ? response({ KeyMetadata: { Arn: KEY_ARN, KeyManager: "AWS", KeySpec: "SYMMETRIC_DEFAULT", KeyUsage: "ENCRYPT_DECRYPT", KeyState: "Enabled" } })
      : response({ Tags: [{ TagKey: "EMS-Tenant-Id", TagValue: TENANT_ID }] }),
  }), AwsKmsConfigurationError);
  await assert.rejects(() => describeCustomerManagedSymmetricKey(KEY_ARN, {
    tenantId: TENANT_ID,
    env: BASE_ENV,
    fetchImpl: async (_url, options) => options.headers["x-amz-target"] === "TrentService.DescribeKey"
      ? response({ KeyMetadata: { Arn: KEY_ARN, KeyManager: "CUSTOMER", KeySpec: "SYMMETRIC_DEFAULT", KeyUsage: "ENCRYPT_DECRYPT", KeyState: "Enabled" } })
      : response({ Tags: [{ TagKey: "EMS-Tenant-Id", TagValue: "db222222-2222-4222-8222-222222222222" }] }),
  }), /not tagged for the authenticated EMS tenant/);
  await assert.rejects(() => describeCustomerManagedSymmetricKey(KEY_ARN, { tenantId: TENANT_ID, env: { ...BASE_ENV, AWS_REGION: "us-west-2" }, fetchImpl: async () => response({}) }), /region/);
  await assert.rejects(() => describeCustomerManagedSymmetricKey(KEY_ARN, { env: BASE_ENV, fetchImpl: async () => response({}) }), /tenant context/);
});

test("generates and decrypts AES-256 data-key envelopes with the supplied encryption context", async () => {
  const encryptionContext = { Application: "EMS", TenantId: "invented-tenant", KeyVersion: "2" };
  const generated = await generateKmsDataKey(KEY_ARN, encryptionContext, {
    env: BASE_ENV,
    fetchImpl: async (_url, options) => {
      assert.equal(options.headers["x-amz-target"], "TrentService.GenerateDataKey");
      const body = JSON.parse(options.body);
      assert.deepEqual(body.EncryptionContext, encryptionContext);
      assert.equal(body.KeySpec, "AES_256");
      return response({ KeyId: KEY_ARN, Plaintext: plainDataKey.toString("base64"), CiphertextBlob: encryptedBlob.toString("base64") });
    },
  });
  assert.deepEqual(generated.plaintextKey, plainDataKey);
  assert.deepEqual(generated.encryptedDataKey, encryptedBlob);
  const decrypted = await decryptKmsDataKey(KEY_ARN, encryptedBlob, encryptionContext, {
    env: BASE_ENV,
    fetchImpl: async (_url, options) => {
      const body = JSON.parse(options.body);
      assert.equal(options.headers["x-amz-target"], "TrentService.Decrypt");
      assert.equal(body.CiphertextBlob, encryptedBlob.toString("base64"));
      assert.deepEqual(body.EncryptionContext, encryptionContext);
      return response({ KeyId: KEY_ARN, Plaintext: plainDataKey.toString("base64") });
    },
  });
  assert.deepEqual(decrypted, plainDataKey);
  generated.plaintextKey.fill(0);
  decrypted.fill(0);
});

test("rejects malformed KMS data-key responses and never accepts short envelopes", async () => {
  await assert.rejects(() => generateKmsDataKey(KEY_ARN, {}, {
    env: BASE_ENV,
    fetchImpl: async () => response({ KeyId: KEY_ARN, Plaintext: Buffer.alloc(16).toString("base64"), CiphertextBlob: encryptedBlob.toString("base64") }),
  }), AwsKmsRequestError);
  await assert.rejects(() => decryptKmsDataKey(KEY_ARN, Buffer.alloc(20), {}, { env: BASE_ENV }), AwsKmsRequestError);
});
