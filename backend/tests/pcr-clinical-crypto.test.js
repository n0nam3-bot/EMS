import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  decryptPcrClinicalDetails,
  encryptPcrClinicalDetails,
  encryptionStatus,
  PcrClinicalIntegrityError,
  PcrEncryptionConfigurationError,
  encryptPcrClinicalDetailsWithMasterKey,
  decryptPcrClinicalDetailsWithMasterKey,
} from "../backend_pcr_crypto.js";

const ENV_KEYS = [
  "EMS_PCR_ENCRYPTION_KEY_V1",
  "EMS_PCR_ENCRYPTION_KEY_V2",
  "EMS_PCR_ENCRYPTION_KEY_V3",
  "EMS_PCR_ENCRYPTION_KEY_V99",
  "EMS_PCR_ENCRYPTION_ACTIVE_VERSION",
  "EMS_PCR_CLINICAL_ENABLED",
];
const original = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));
afterEach(() => {
  for (const key of ENV_KEYS) {
    if (original[key] === undefined) delete process.env[key];
    else process.env[key] = original[key];
  }
});

const tenantId = "70a7d6c1-3c12-4caa-995f-3498f7317bb4";
const pcrId = "cb37a2a2-21c0-4e2b-83ba-c1a10ae3d2b8";
const sample = {
  patient: { fullName: "Invented Training Patient", allergies: "Example only" },
  assessment: { chiefComplaint: "Training scenario only" },
};

function configure(version = 1) {
  process.env.EMS_PCR_ENCRYPTION_KEY_V1 = "11".repeat(32);
  process.env.EMS_PCR_ENCRYPTION_KEY_V2 = "22".repeat(32);
  process.env.EMS_PCR_ENCRYPTION_KEY_V3 = "33".repeat(32);
  process.env.EMS_PCR_ENCRYPTION_ACTIVE_VERSION = String(version);
  process.env.EMS_PCR_CLINICAL_ENABLED = "true";
}

test("AES-256-GCM encrypts and decrypts the same clinical value", () => {
  configure();
  const encrypted = encryptPcrClinicalDetails(sample, tenantId, pcrId);
  assert.equal(encrypted.keyVersion, 1);
  assert.ok(Buffer.isBuffer(encrypted.encryptedPayload));
  assert.deepEqual(decryptPcrClinicalDetails(encrypted.encryptedPayload, 1, tenantId, pcrId), sample);
  assert.equal(encrypted.encryptedPayload.includes(Buffer.from("Invented Training Patient")), false);
});

test("each encryption uses a fresh nonce and produces different ciphertext", () => {
  configure();
  const first = encryptPcrClinicalDetails(sample, tenantId, pcrId);
  const second = encryptPcrClinicalDetails(sample, tenantId, pcrId);
  assert.notDeepEqual(first.encryptedPayload, second.encryptedPayload);
  assert.notDeepEqual(first.encryptedPayload.subarray(0, 12), second.encryptedPayload.subarray(0, 12));
});

test("authenticated context binds ciphertext to the tenant and PCR", () => {
  configure();
  const encrypted = encryptPcrClinicalDetails(sample, tenantId, pcrId);
  assert.throws(
    () => decryptPcrClinicalDetails(encrypted.encryptedPayload, 1, "9b1fcbbd-17b3-441c-aace-60c7d55f75e1", pcrId),
    PcrClinicalIntegrityError,
  );
  assert.throws(
    () => decryptPcrClinicalDetails(encrypted.encryptedPayload, 1, tenantId, "f6c4dd33-a2e8-4ff2-a6fb-8d5c00f6a3a1"),
    PcrClinicalIntegrityError,
  );
});

test("tampered ciphertext fails closed", () => {
  configure();
  const encrypted = encryptPcrClinicalDetails(sample, tenantId, pcrId);
  const tampered = Buffer.from(encrypted.encryptedPayload);
  tampered[tampered.length - 1] ^= 0x01;
  assert.throws(() => decryptPcrClinicalDetails(tampered, 1, tenantId, pcrId), PcrClinicalIntegrityError);
});

test("versioned keyring decrypts old records while new writes use the active key", () => {
  configure(1);
  const oldRecord = encryptPcrClinicalDetails(sample, tenantId, pcrId);
  process.env.EMS_PCR_ENCRYPTION_ACTIVE_VERSION = "3";
  const newRecord = encryptPcrClinicalDetails(sample, tenantId, pcrId);
  assert.equal(newRecord.keyVersion, 3);
  assert.deepEqual(decryptPcrClinicalDetails(oldRecord.encryptedPayload, 1, tenantId, pcrId), sample);
  assert.deepEqual(decryptPcrClinicalDetails(newRecord.encryptedPayload, 3, tenantId, pcrId), sample);
  assert.deepEqual(encryptionStatus().configuredVersions, [1, 2, 3]);
});

test("the versioned key provider supports the schema's upper key-version bound without exposing key material", () => {
  configure();
  process.env.EMS_PCR_ENCRYPTION_KEY_V99 = "99".repeat(32);
  process.env.EMS_PCR_ENCRYPTION_ACTIVE_VERSION = "99";
  const encrypted = encryptPcrClinicalDetails(sample, tenantId, pcrId);
  assert.equal(encrypted.keyVersion, 99);
  assert.equal(encryptionStatus().configured, true);
  assert.equal(JSON.stringify(encryptionStatus()).includes("99".repeat(32)), false);
  assert.deepEqual(decryptPcrClinicalDetails(encrypted.encryptedPayload, 99, tenantId, pcrId), sample);
});

test("missing, malformed or inactive encryption configuration fails closed", () => {
  for (const key of ENV_KEYS) delete process.env[key];
  assert.deepEqual(encryptionStatus(), { enabled: false, configured: false, activeVersion: 1, configuredVersions: [], provider: "environment-versioned-keyring" });
  assert.throws(() => encryptPcrClinicalDetails(sample, tenantId, pcrId), PcrEncryptionConfigurationError);
  process.env.EMS_PCR_ENCRYPTION_KEY_V1 = "not-a-key";
  assert.throws(() => encryptPcrClinicalDetails(sample, tenantId, pcrId), PcrEncryptionConfigurationError);
  process.env.EMS_PCR_ENCRYPTION_KEY_V1 = "11".repeat(32);
  process.env.EMS_PCR_ENCRYPTION_ACTIVE_VERSION = "100";
  assert.throws(() => encryptPcrClinicalDetails(sample, tenantId, pcrId), PcrEncryptionConfigurationError);
});

test("KMS-unwrapped AES-256 data keys preserve the EMS-0048 clinical ciphertext contract", () => {
  const masterKey = Buffer.alloc(32, 0x6b);
  const encrypted = encryptPcrClinicalDetailsWithMasterKey(sample, tenantId, pcrId, 17, masterKey);
  assert.equal(encrypted.keyVersion, 17);
  assert.deepEqual(decryptPcrClinicalDetailsWithMasterKey(encrypted.encryptedPayload, 17, tenantId, pcrId, masterKey), sample);
  assert.throws(() => decryptPcrClinicalDetailsWithMasterKey(encrypted.encryptedPayload, 17, tenantId, "another-pcr-id", masterKey), PcrClinicalIntegrityError);
  masterKey.fill(0);
});
