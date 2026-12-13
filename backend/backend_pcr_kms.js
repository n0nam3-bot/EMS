// Tenant-specific AWS KMS envelope encryption for the existing PCR clinical
// details ciphertext format. PostgreSQL stores only KMS-encrypted data keys.
import { activeClinicalKeyVersion, configuredClinicalKeyVersions, findMissingLegacyClinicalKeyVersions } from "./backend_pcr_key_provider.js";
import {
  decryptPcrClinicalDetails,
  decryptPcrClinicalDetailsWithMasterKey,
  encryptPcrClinicalDetails,
  encryptPcrClinicalDetailsWithMasterKey,
  PcrEncryptionConfigurationError,
} from "./backend_pcr_crypto.js";
import {
  awsKmsConfigurationStatus,
  decryptKmsDataKey,
  describeCustomerManagedSymmetricKey,
  generateKmsDataKey,
} from "./backend_aws_kms.js";
import { auditChange } from "./backend_audit.js";

const KMS_CONTEXT_APPLICATION = "EMS";
const KMS_CONTEXT_PURPOSE = "pcr-clinical-details";
const KMS_BATCH_DEFAULT = 5;
const KMS_BATCH_MAX = 10;

function isKmsArn(value) {
  return typeof value === "string" && /^arn:(?:aws|aws-us-gov|aws-cn):kms:[^:]+:\d{12}:key\/[0-9a-f-]{36}$/i.test(value);
}

function encryptionContext(tenantId, keyVersion) {
  return {
    Application: KMS_CONTEXT_APPLICATION,
    Purpose: KMS_CONTEXT_PURPOSE,
    TenantId: String(tenantId),
    KeyVersion: String(keyVersion),
  };
}

function clearKeyCache(cache) {
  for (const key of cache.values()) key.fill(0);
  cache.clear();
}

async function readTenantKmsConfig(client, tenantId, { lock = false } = {}) {
  const result = await client.query(
    `SELECT t.encryption_key_ref, c.kms_key_arn, c.legacy_max_key_version,
            c.active_key_version, c.configured_at
       FROM tenants t
       LEFT JOIN tenant_clinical_kms_config c ON c.tenant_id = t.tenant_id
      WHERE t.tenant_id = $1${lock ? " FOR UPDATE OF t" : ""}`,
    [tenantId],
  );
  const row = result.rows[0];
  if (!row) throw new PcrEncryptionConfigurationError("The tenant clinical encryption configuration is unavailable.");
  const hasReference = isKmsArn(row.encryption_key_ref);
  if (!row.kms_key_arn) {
    if (hasReference) throw new PcrEncryptionConfigurationError("The tenant KMS reference exists without its protected key configuration. Access is blocked; contact an administrator.");
    return null;
  }
  if (!hasReference || row.encryption_key_ref !== row.kms_key_arn) {
    throw new PcrEncryptionConfigurationError("The tenant KMS reference does not match its protected key configuration.");
  }
  if (!awsKmsConfigurationStatus().configured) {
    throw new PcrEncryptionConfigurationError("The tenant KMS key is configured but the server KMS connection is unavailable.");
  }
  return {
    keyArn: row.kms_key_arn,
    legacyMaxVersion: Number(row.legacy_max_key_version),
    activeVersion: Number(row.active_key_version),
    configuredAt: row.configured_at,
  };
}

async function loadKmsMasterKey(client, tenantId, keyVersion, cache = new Map()) {
  const cached = cache.get(keyVersion);
  if (cached) return cached;
  const config = await readTenantKmsConfig(client, tenantId);
  if (!config || keyVersion <= config.legacyMaxVersion) {
    const error = new PcrEncryptionConfigurationError("The requested clinical key version is not a KMS-managed version.");
    error.code = "PCR_KMS_LEGACY_VERSION";
    throw error;
  }
  const result = await client.query(
    `SELECT encrypted_data_key FROM tenant_clinical_kms_key_versions
      WHERE tenant_id = $1 AND key_version = $2`,
    [tenantId, keyVersion],
  );
  const envelope = result.rows[0]?.encrypted_data_key;
  if (!Buffer.isBuffer(envelope)) {
    throw new PcrEncryptionConfigurationError(`The referenced managed clinical key version ${keyVersion} is missing. Restore its exact envelope before accessing affected records.`);
  }
  const masterKey = await decryptKmsDataKey(config.keyArn, envelope, encryptionContext(tenantId, keyVersion));
  cache.set(keyVersion, masterKey);
  return masterKey;
}

export async function getTenantClinicalEncryptionStatus(client, tenantId) {
  const envStatus = {
    enabled: process.env.EMS_PCR_CLINICAL_ENABLED === "true",
    activeVersion: activeClinicalKeyVersion(),
    configuredVersions: configuredClinicalKeyVersions(),
  };
  const config = await readTenantKmsConfig(client, tenantId);
  if (!config) {
    const active = envStatus.activeVersion;
    return {
      enabled: envStatus.enabled,
      configured: Boolean(active && envStatus.configuredVersions.includes(active)),
      provider: "environment-versioned-keyring",
      activeVersion: active,
      configuredVersions: envStatus.configuredVersions,
      kmsConfigured: false,
      kmsRegion: null,
    };
  }
  const rows = await client.query(
    `SELECT key_version FROM tenant_clinical_kms_key_versions
      WHERE tenant_id = $1 ORDER BY key_version`,
    [tenantId],
  );
  const kmsVersions = rows.rows.map((row) => Number(row.key_version));
  const legacyVersions = envStatus.configuredVersions.filter((version) => version <= config.legacyMaxVersion);
  const configuredVersions = [...new Set([...legacyVersions, ...kmsVersions])].sort((a, b) => a - b);
  const activePresent = kmsVersions.includes(config.activeVersion);
  return {
    enabled: envStatus.enabled,
    configured: Boolean(envStatus.enabled && activePresent && awsKmsConfigurationStatus().configured),
    provider: "aws-kms-envelope",
    activeVersion: config.activeVersion,
    configuredVersions,
    kmsConfigured: true,
    kmsRegion: process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || null,
    kmsKeyConfigured: true,
  };
}

export async function encryptTenantPcrClinicalDetails(client, value, tenantId, pcrId, sharedCache = null) {
  // A shared lock serializes the key choice with provisioning/rotation, which
  // take a conflicting tenant-row UPDATE lock before activating new key data.
  await client.query("SELECT tenant_id FROM tenants WHERE tenant_id = $1 FOR SHARE", [tenantId]);
  const config = await readTenantKmsConfig(client, tenantId);
  if (!config) return encryptPcrClinicalDetails(value, tenantId, pcrId);
  const cache = sharedCache || new Map();
  const ownsCache = !sharedCache;
  try {
    const masterKey = await loadKmsMasterKey(client, tenantId, config.activeVersion, cache);
    return encryptPcrClinicalDetailsWithMasterKey(value, tenantId, pcrId, config.activeVersion, masterKey);
  } finally {
    if (ownsCache) clearKeyCache(cache);
  }
}

export async function decryptTenantPcrClinicalDetails(client, encryptedPayload, keyVersion, tenantId, pcrId, sharedCache = null) {
  const version = Number(keyVersion);
  const config = await readTenantKmsConfig(client, tenantId);
  if (!config || version <= config.legacyMaxVersion) {
    return decryptPcrClinicalDetails(encryptedPayload, version, tenantId, pcrId);
  }
  const cache = sharedCache || new Map();
  const ownsCache = !sharedCache;
  try {
    const masterKey = await loadKmsMasterKey(client, tenantId, version, cache);
    return decryptPcrClinicalDetailsWithMasterKey(encryptedPayload, version, tenantId, pcrId, masterKey);
  } finally {
    if (ownsCache) clearKeyCache(cache);
  }
}

export async function configureTenantClinicalKms(client, tenantId, actor, keyArn) {
  if (typeof keyArn !== "string" || !isKmsArn(keyArn.trim())) {
    throw Object.assign(new Error("Enter a canonical AWS KMS customer-managed key ARN."), { status: 400 });
  }
  const canonicalArn = keyArn.trim();
  // Validate the remote key before holding a database row lock. A concurrent
  // provisioner is serialized by the protected function and then rejected.
  const keyInfo = await describeCustomerManagedSymmetricKey(canonicalArn, { tenantId });
  const existing = await readTenantKmsConfig(client, tenantId, { lock: true });
  if (existing) throw Object.assign(new Error("This tenant already has a managed KMS key. Key replacement requires a separately reviewed migration."), { status: 409 });
  const existingRecords = await client.query(
    "SELECT DISTINCT key_version FROM pcr_clinical_details WHERE tenant_id = $1 ORDER BY key_version",
    [tenantId],
  );
  const configuredLegacyVersions = configuredClinicalKeyVersions();
  const referencedLegacyVersions = existingRecords.rows.map((row) => Number(row.key_version));
  const missingLegacyVersions = findMissingLegacyClinicalKeyVersions(referencedLegacyVersions, configuredLegacyVersions);
  if (missingLegacyVersions.length) {
    throw new PcrEncryptionConfigurationError(
      `Managed KMS cannot be enabled until the exact legacy clinical key versions ${missingLegacyVersions.join(", ")} are restored on the server. No existing clinical records were changed.`,
    );
  }
  const legacyMaxVersion = Math.max(
    referencedLegacyVersions.length ? Math.max(...referencedLegacyVersions) : 0,
    ...configuredLegacyVersions,
  );
  if (legacyMaxVersion >= 99) {
    throw new PcrEncryptionConfigurationError("No clinical key-version slot remains for managed KMS setup.");
  }
  const firstKmsVersion = legacyMaxVersion + 1;
  const envelope = await generateKmsDataKey(keyInfo.keyArn, encryptionContext(tenantId, firstKmsVersion));
  try {
    await client.query(
      "SELECT configure_tenant_clinical_kms($1, $2, $3, $4)",
      [keyInfo.keyArn, legacyMaxVersion, firstKmsVersion, envelope.encryptedDataKey],
    );
  } finally {
    envelope.plaintextKey.fill(0);
  }
  await auditChange(client, actor, "tenant_clinical_kms_config", tenantId, {
    operation: "clinical_kms_configured",
    provider: "aws-kms-envelope",
    keyVersion: firstKmsVersion,
    region: keyInfo.region,
    accountId: keyInfo.accountId,
  });
  return { provider: "aws-kms-envelope", activeVersion: firstKmsVersion, region: keyInfo.region };
}

export async function rotateTenantKmsDataKey(client, tenantId, actor) {
  const config = await readTenantKmsConfig(client, tenantId, { lock: true });
  if (!config) throw new PcrEncryptionConfigurationError("Configure a tenant KMS key before creating a managed data-key version.");
  const result = await client.query(
    `SELECT COALESCE(MAX(key_version), 0)::int AS max_version
       FROM tenant_clinical_kms_key_versions WHERE tenant_id = $1`,
    [tenantId],
  );
  const nextVersion = Number(result.rows[0]?.max_version || 0) + 1;
  if (nextVersion > 99) throw new PcrEncryptionConfigurationError("No clinical key-version slot remains for rotation.");
  const envelope = await generateKmsDataKey(config.keyArn, encryptionContext(tenantId, nextVersion));
  try {
    await client.query("SELECT activate_tenant_clinical_kms_key_version($1, $2)", [nextVersion, envelope.encryptedDataKey]);
  } finally {
    envelope.plaintextKey.fill(0);
  }
  await auditChange(client, actor, "tenant_clinical_kms_config", tenantId, {
    operation: "clinical_kms_data_key_rotated",
    fromKeyVersion: config.activeVersion,
    toKeyVersion: nextVersion,
  });
  return { provider: "aws-kms-envelope", previousVersion: config.activeVersion, activeVersion: nextVersion };
}

export const KMS_ROTATION_BATCH_DEFAULT = KMS_BATCH_DEFAULT;
export const KMS_ROTATION_BATCH_MAX = KMS_BATCH_MAX;
