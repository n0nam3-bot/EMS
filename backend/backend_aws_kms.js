// Minimal AWS KMS JSON-protocol client. Uses Node's built-in crypto/fetch so
// EMS does not depend on a transitive SDK or vendor code copied into the repo.
// Credentials are read only from server environment; they are never returned,
// persisted, logged, or exposed to browser/API responses.
import { createHash, createHmac } from "node:crypto";

const SERVICE = "kms";
const TARGET_PREFIX = "TrentService.";
const CONTENT_TYPE = "application/x-amz-json-1.1";
const REQUEST_TIMEOUT_MS = 12_000;

export class AwsKmsConfigurationError extends Error {
  constructor(message = "The managed clinical-key service is not configured.") {
    super(message);
    this.name = "AwsKmsConfigurationError";
    this.code = "AWS_KMS_CONFIG";
  }
}

export class AwsKmsRequestError extends Error {
  constructor(message = "The managed clinical-key request could not be completed.") {
    super(message);
    this.name = "AwsKmsRequestError";
    this.code = "AWS_KMS_REQUEST";
  }
}

export function parseCustomerKmsKeyArn(value) {
  if (typeof value !== "string") return null;
  const match = value.trim().match(/^arn:(aws|aws-us-gov|aws-cn):kms:([a-z0-9-]+):(\d{12}):key\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i);
  if (!match) return null;
  return { partition: match[1].toLowerCase(), region: match[2], accountId: match[3], keyId: match[4].toLowerCase(), arn: value.trim() };
}

function requiredConfig(env) {
  const region = env.AWS_REGION || env.AWS_DEFAULT_REGION || "";
  const accessKeyId = env.AWS_ACCESS_KEY_ID || "";
  const secretAccessKey = env.AWS_SECRET_ACCESS_KEY || "";
  const sessionToken = env.AWS_SESSION_TOKEN || "";
  if (!/^[a-z]{2}(?:-gov)?-[a-z]+-\d$/.test(region)) {
    throw new AwsKmsConfigurationError("AWS_REGION is missing or invalid.");
  }
  if (!accessKeyId || !secretAccessKey) {
    throw new AwsKmsConfigurationError("Server-side AWS KMS credentials are not configured.");
  }
  if (accessKeyId.startsWith("ASIA") && !sessionToken) {
    throw new AwsKmsConfigurationError("Temporary AWS credentials require AWS_SESSION_TOKEN.");
  }
  return { region, accessKeyId, secretAccessKey, sessionToken };
}

const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const hmac = (key, value) => createHmac("sha256", key).update(value).digest();

function signingKey(secret, date, region) {
  const dateKey = hmac(Buffer.from(`AWS4${secret}`, "utf8"), date);
  const regionKey = hmac(dateKey, region);
  const serviceKey = hmac(regionKey, SERVICE);
  return hmac(serviceKey, "aws4_request");
}

function amzTimestamp(date) {
  return date.toISOString().replace(/[:-]|\.\d{3}/g, "");
}

function endpointFor(region) {
  const suffix = region.startsWith("cn-") ? "amazonaws.com.cn" : "amazonaws.com";
  return `https://${SERVICE}.${region}.${suffix}/`;
}

export async function kmsJsonRequest(action, input, options = {}) {
  const env = options.env || process.env;
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const now = options.now || new Date();
  const config = requiredConfig(env);
  if (typeof fetchImpl !== "function") throw new AwsKmsConfigurationError("This Node runtime does not provide fetch().");
  if (!/^[A-Z][A-Za-z0-9]+$/.test(action)) throw new AwsKmsConfigurationError("The requested KMS operation is invalid.");

  const host = `kms.${config.region}.${config.region.startsWith("cn-") ? "amazonaws.com.cn" : "amazonaws.com"}`;
  const target = `${TARGET_PREFIX}${action}`;
  const body = JSON.stringify(input);
  const payloadHash = sha256(body);
  const amzDate = amzTimestamp(now);
  const date = amzDate.slice(0, 8);
  const canonicalValues = {
    "content-type": CONTENT_TYPE,
    host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
    "x-amz-target": target,
  };
  if (config.sessionToken) canonicalValues["x-amz-security-token"] = config.sessionToken;
  const headerNames = Object.keys(canonicalValues).sort();
  const canonicalHeaders = headerNames.map((name) => `${name}:${String(canonicalValues[name]).trim().replace(/\s+/g, " ")}`).join("\n");
  const signedHeaders = headerNames.join(";");
  const canonicalRequest = ["POST", "/", "", canonicalHeaders, signedHeaders, payloadHash].join("\n");
  const scope = `${date}/${config.region}/${SERVICE}/aws4_request`;
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(canonicalRequest)].join("\n");
  const signature = createHmac("sha256", signingKey(config.secretAccessKey, date, config.region))
    .update(stringToSign).digest("hex");
  const authorization = `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const headers = {
    "content-type": CONTENT_TYPE,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
    "x-amz-target": target,
    authorization,
  };
  if (config.sessionToken) headers["x-amz-security-token"] = config.sessionToken;

  let response;
  try {
    response = await fetchImpl(endpointFor(config.region), {
      method: "POST",
      headers,
      body,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new AwsKmsRequestError("The managed clinical-key service is unavailable.");
  }
  let payload;
  try { payload = await response.json(); } catch { payload = null; }
  if (!response.ok || !payload || typeof payload !== "object") {
    // Do not echo AWS response bodies: they can contain key identifiers or
    // environment-specific diagnostics that should remain server-side.
    throw new AwsKmsRequestError(`The managed clinical-key service rejected the ${action} request.`);
  }
  return payload;
}

export async function describeCustomerManagedSymmetricKey(keyArn, options = {}) {
  const parsed = parseCustomerKmsKeyArn(keyArn);
  if (!parsed) throw new AwsKmsConfigurationError("Enter an immutable AWS KMS customer-managed key ARN, not an alias.");
  const tenantId = options.tenantId;
  if (typeof tenantId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tenantId)) {
    throw new AwsKmsConfigurationError("The authenticated tenant context is required to validate KMS key ownership.");
  }
  const env = options.env || process.env;
  const region = env.AWS_REGION || env.AWS_DEFAULT_REGION;
  if (region !== parsed.region) throw new AwsKmsConfigurationError("The KMS key ARN region does not match AWS_REGION.");
  const result = await kmsJsonRequest("DescribeKey", { KeyId: parsed.arn }, options);
  const metadata = result?.KeyMetadata;
  if (!metadata || metadata.Arn !== parsed.arn || metadata.KeyManager !== "CUSTOMER" || metadata.KeySpec !== "SYMMETRIC_DEFAULT" || metadata.KeyUsage !== "ENCRYPT_DECRYPT" || metadata.KeyState !== "Enabled") {
    throw new AwsKmsConfigurationError("The selected KMS key must be an enabled customer-managed symmetric encryption key.");
  }
  // The shared EMS service identity may have access to many tenant keys. A
  // resource tag prevents one tenant administrator from attaching another
  // tenant's CMK merely by supplying its otherwise-valid ARN.
  const tagResult = await kmsJsonRequest("ListResourceTags", { KeyId: parsed.arn }, options);
  const tenantTag = Array.isArray(tagResult?.Tags)
    ? tagResult.Tags.find((tag) => tag?.TagKey === "EMS-Tenant-Id")
    : null;
  if (tenantTag?.TagValue !== tenantId) {
    throw new AwsKmsConfigurationError("The selected KMS key is not tagged for the authenticated EMS tenant.");
  }
  return { keyArn: metadata.Arn, region: parsed.region, accountId: parsed.accountId };
}

export async function generateKmsDataKey(keyArn, encryptionContext, options = {}) {
  const result = await kmsJsonRequest("GenerateDataKey", {
    KeyId: keyArn,
    KeySpec: "AES_256",
    EncryptionContext: encryptionContext,
  }, options);
  const plaintextKey = result?.Plaintext ? Buffer.from(result.Plaintext, "base64") : null;
  const encryptedDataKey = result?.CiphertextBlob ? Buffer.from(result.CiphertextBlob, "base64") : null;
  if (!plaintextKey || plaintextKey.length !== 32 || !encryptedDataKey || encryptedDataKey.length < 64 || result.KeyId !== keyArn) {
    plaintextKey?.fill(0);
    throw new AwsKmsRequestError("The managed clinical-key service returned an invalid data-key envelope.");
  }
  return { plaintextKey, encryptedDataKey };
}

export async function decryptKmsDataKey(keyArn, encryptedDataKey, encryptionContext, options = {}) {
  if (!Buffer.isBuffer(encryptedDataKey) || encryptedDataKey.length < 64) {
    throw new AwsKmsRequestError("The stored managed clinical-key envelope is invalid.");
  }
  const result = await kmsJsonRequest("Decrypt", {
    KeyId: keyArn,
    CiphertextBlob: encryptedDataKey.toString("base64"),
    EncryptionContext: encryptionContext,
  }, options);
  const plaintextKey = result?.Plaintext ? Buffer.from(result.Plaintext, "base64") : null;
  if (!plaintextKey || plaintextKey.length !== 32 || result.KeyId !== keyArn) {
    plaintextKey?.fill(0);
    throw new AwsKmsRequestError("The managed clinical-key service returned an invalid data key.");
  }
  return plaintextKey;
}

export function awsKmsConfigurationStatus(env = process.env) {
  try {
    requiredConfig(env);
    return { configured: true, region: env.AWS_REGION || env.AWS_DEFAULT_REGION, credentialMode: (env.AWS_ACCESS_KEY_ID || "").startsWith("ASIA") ? "temporary-session" : "environment-credentials" };
  } catch {
    return { configured: false, region: env.AWS_REGION || env.AWS_DEFAULT_REGION || null, credentialMode: "unconfigured" };
  }
}
