import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";
import { activeClinicalKeyVersion, configuredClinicalKeyVersions, readClinicalMasterKey } from "./backend_pcr_key_provider.js";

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

function activeVersion() {
  const version = activeClinicalKeyVersion();
  if (!version) throw new PcrEncryptionConfigurationError("The active clinical encryption key version is invalid.");
  return version;
}

function requireKey(version) {
  const key = readClinicalMasterKey(Number(version));
  if (!key) throw new PcrEncryptionConfigurationError(`Clinical encryption key version ${version} is unavailable.`);
  return key;
}

export function encryptionStatus() {
  let active = null;
  try { active = activeVersion(); } catch { /* report unavailable without exposing configuration */ }
  const configuredVersions = configuredClinicalKeyVersions();
  return {
    enabled: process.env.EMS_PCR_CLINICAL_ENABLED === "true",
    configured: Boolean(active && configuredVersions.includes(active)),
    activeVersion: active,
    configuredVersions,
    provider: "environment-versioned-keyring",
  };
}

function deriveTenantKey(masterKey, tenantId) {
  if (typeof tenantId !== "string" || !tenantId) throw new PcrClinicalIntegrityError("The clinical record context is invalid.");
  // Preserve the EMS-0048 derivation contract so every existing ciphertext
  // remains decryptable with the same key version and tenant context.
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

function encryptWithMasterKey(value, tenantId, pcrId, version, masterKey) {
  const aad = associatedData(tenantId, pcrId);
  const key = deriveTenantKey(masterKey, tenantId);
  const nonce = randomBytes(NONCE_BYTES);
  const cipher = createCipheriv(ALGORITHM, key, nonce);
  cipher.setAAD(aad);
  const ciphertext = Buffer.concat([
    cipher.update(Buffer.from(JSON.stringify(value), "utf8")),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  key.fill(0);
  return { encryptedPayload: Buffer.concat([nonce, tag, ciphertext]), keyVersion: version };
}

function decryptWithMasterKey(encryptedPayload, version, tenantId, pcrId, masterKey) {
  if (!Buffer.isBuffer(encryptedPayload) || encryptedPayload.length <= NONCE_BYTES + TAG_BYTES) {
    throw new PcrClinicalIntegrityError();
  }
  const key = deriveTenantKey(masterKey, tenantId);
  const aad = associatedData(tenantId, pcrId);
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
  } catch (error) {
    if (error instanceof PcrEncryptionConfigurationError) throw error;
    throw new PcrClinicalIntegrityError();
  } finally {
    key.fill(0);
  }
}

export function encryptPcrClinicalDetailsWithMasterKey(value, tenantId, pcrId, version, masterKey) {
  if (!Buffer.isBuffer(masterKey) || masterKey.length !== 32 || !Number.isInteger(version) || version < 1 || version > 99) {
    throw new PcrEncryptionConfigurationError("The clinical encryption key is unavailable.");
  }
  return encryptWithMasterKey(value, tenantId, pcrId, version, masterKey);
}

export function decryptPcrClinicalDetailsWithMasterKey(encryptedPayload, version, tenantId, pcrId, masterKey) {
  if (!Buffer.isBuffer(masterKey) || masterKey.length !== 32 || !Number.isInteger(Number(version)) || Number(version) < 1 || Number(version) > 99) {
    throw new PcrEncryptionConfigurationError("The clinical encryption key is unavailable.");
  }
  return decryptWithMasterKey(encryptedPayload, Number(version), tenantId, pcrId, masterKey);
}

export function encryptPcrClinicalDetails(value, tenantId, pcrId) {
  const version = activeVersion();
  const masterKey = requireKey(version);
  try { return encryptWithMasterKey(value, tenantId, pcrId, version, masterKey); }
  finally { masterKey.fill(0); }
}

export function decryptPcrClinicalDetails(encryptedPayload, keyVersion, tenantId, pcrId) {
  const version = Number(keyVersion);
  if (!Number.isInteger(version) || version < 1 || version > 99) throw new PcrClinicalIntegrityError();
  const masterKey = requireKey(version);
  try { return decryptWithMasterKey(encryptedPayload, version, tenantId, pcrId, masterKey); }
  finally { masterKey.fill(0); }
}
