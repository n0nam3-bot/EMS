import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const NONCE_BYTES = 12;
const TAG_BYTES = 16;

export class PcrEncryptionConfigurationError extends Error {
  constructor(message = "Clinical-record encryption is not configured.") {
    super(message);
    this.name = "PcrEncryptionConfigurationError";
    this.code = "PCR_ENCRYPTION_CONFIG";
  }
}

export class PcrClinicalIntegrityError extends Error {
  constructor(message = "The stored clinical record could not be authenticated.") {
    super(message);
    this.name = "PcrClinicalIntegrityError";
    this.code = "PCR_CLINICAL_INTEGRITY";
  }
}

function readKey(version) {
  const value = process.env[`EMS_PCR_ENCRYPTION_KEY_V${version}`] || "";
  if (!/^[0-9a-f]{64}$/i.test(value)) return null;
  return Buffer.from(value, "hex");
}

function activeVersion() {
  const raw = process.env.EMS_PCR_ENCRYPTION_ACTIVE_VERSION || "1";
  if (!/^[12]$/.test(raw)) throw new PcrEncryptionConfigurationError("The active clinical encryption key version is invalid.");
  return Number(raw);
}

export function encryptionStatus() {
  let active = null;
  try { active = activeVersion(); } catch { /* report unavailable without exposing configuration */ }
  const configuredVersions = [1, 2].filter((version) => Boolean(readKey(version)));
  return {
    enabled: process.env.EMS_PCR_CLINICAL_ENABLED === "true",
    configured: Boolean(active && readKey(active)),
    activeVersion: active,
    configuredVersions,
  };
}

function requireKey(version) {
  const key = readKey(version);
  if (!key) throw new PcrEncryptionConfigurationError(`Clinical encryption key version ${version} is unavailable.`);
  return key;
}

function deriveTenantKey(masterKey, tenantId) {
  if (typeof tenantId !== "string" || !tenantId) throw new PcrClinicalIntegrityError("The clinical record context is invalid.");
  // Each tenant receives a domain-separated AES key derived from the active
  // master version. Tenant IDs are public context, not secret key material.
  return Buffer.from(hkdfSync(
    "sha256",
    masterKey,
    Buffer.from(tenantId, "utf8"),
    Buffer.from("EMS-PCR-CLINICAL-TENANT-KEY\u0000v1", "utf8"),
    32,
  ));
}

function associatedData(tenantId, pcrId) {
  if (typeof tenantId !== "string" || typeof pcrId !== "string") {
    throw new PcrClinicalIntegrityError("The clinical record context is invalid.");
  }
  return Buffer.from(`EMS-PCR-CLINICAL\u0000v1\u0000${tenantId}\u0000${pcrId}`, "utf8");
}

export function encryptPcrClinicalDetails(value, tenantId, pcrId) {
  const version = activeVersion();
  const aad = associatedData(tenantId, pcrId);
  const key = deriveTenantKey(requireKey(version), tenantId);
  const nonce = randomBytes(NONCE_BYTES);
  const cipher = createCipheriv(ALGORITHM, key, nonce);
  cipher.setAAD(aad);
  const ciphertext = Buffer.concat([
    cipher.update(Buffer.from(JSON.stringify(value), "utf8")),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return { encryptedPayload: Buffer.concat([nonce, tag, ciphertext]), keyVersion: version };
}

export function decryptPcrClinicalDetails(encryptedPayload, keyVersion, tenantId, pcrId) {
  if (!Buffer.isBuffer(encryptedPayload) || encryptedPayload.length <= NONCE_BYTES + TAG_BYTES) {
    throw new PcrClinicalIntegrityError();
  }
  const aad = associatedData(tenantId, pcrId);
  const key = deriveTenantKey(requireKey(Number(keyVersion)), tenantId);
  const nonce = encryptedPayload.subarray(0, NONCE_BYTES);
  const tag = encryptedPayload.subarray(NONCE_BYTES, NONCE_BYTES + TAG_BYTES);
  const ciphertext = encryptedPayload.subarray(NONCE_BYTES + TAG_BYTES);
  try {
    const decipher = createDecipheriv(ALGORITHM, key, nonce);
    decipher.setAAD(aad);
    decipher.setAuthTag(tag);
    const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
    const parsed = JSON.parse(plaintext);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("invalid payload shape");
    return parsed;
  } catch {
    throw new PcrClinicalIntegrityError();
  }
}
