// Tenant-scoped, resumable rotation for encrypted PCR clinical details.
// Each batch is a caller-owned withTenant() transaction. Finalized charts are
// deliberately immutable and never enter the update query.
import { getTenantClinicalEncryptionStatus, decryptTenantPcrClinicalDetails, encryptTenantPcrClinicalDetails } from "./backend_pcr_kms.js";
import { PcrEncryptionConfigurationError } from "./backend_pcr_crypto.js";
import { auditChange } from "./backend_audit.js";

export const DEFAULT_ROTATION_BATCH_SIZE = 5;
export const MAX_ROTATION_BATCH_SIZE = 10;

function safeCount(value) { return Number(value || 0); }

async function requireActiveConfiguration(client, tenantId) {
  const config = await getTenantClinicalEncryptionStatus(client, tenantId);
  if (!config.enabled || !config.configured || !Number.isInteger(config.activeVersion)) {
    throw new PcrEncryptionConfigurationError("Clinical encryption must be enabled with a valid active tenant key before rotation.");
  }
  return config;
}

export async function getTenantClinicalKeyRotationStatus(client, tenantId) {
  const config = await requireActiveConfiguration(client, tenantId);
  const result = await client.query(
    `SELECT d.key_version,
            COUNT(*)::int AS total_records,
            COUNT(*) FILTER (WHERE p.finalized_at IS NULL)::int AS eligible_records,
            COUNT(*) FILTER (WHERE p.finalized_at IS NOT NULL)::int AS protected_finalized_records
       FROM pcr_clinical_details d
       JOIN patient_care_records p ON p.pcr_id = d.pcr_id AND p.tenant_id = d.tenant_id
      WHERE d.tenant_id = $1
      GROUP BY d.key_version ORDER BY d.key_version`,
    [tenantId],
  );
  const versions = result.rows.map((row) => ({
    keyVersion: Number(row.key_version),
    totalRecords: safeCount(row.total_records),
    eligibleRecords: safeCount(row.eligible_records),
    protectedFinalizedRecords: safeCount(row.protected_finalized_records),
  }));
  const totalRecords = versions.reduce((sum, row) => sum + row.totalRecords, 0);
  const oldVersions = versions.filter((row) => row.keyVersion !== config.activeVersion);
  const pendingRotationRecords = oldVersions.reduce((sum, row) => sum + row.totalRecords, 0);
  const eligibleRecords = oldVersions.reduce((sum, row) => sum + row.eligibleRecords, 0);
  const protectedFinalizedRecords = oldVersions.reduce((sum, row) => sum + row.protectedFinalizedRecords, 0);
  const referencedOldVersions = oldVersions.filter((row) => row.totalRecords > 0).map((row) => row.keyVersion);
  const configured = new Set(config.configuredVersions);
  const missingKeyVersions = referencedOldVersions.filter((version) => !configured.has(version));
  return {
    provider: config.provider,
    activeVersion: config.activeVersion,
    configuredVersions: config.configuredVersions,
    kmsConfigured: Boolean(config.kmsConfigured),
    kmsRegion: config.kmsRegion || null,
    versions,
    totalRecords,
    pendingRotationRecords,
    eligibleRecords,
    protectedFinalizedRecords,
    referencedOldVersions,
    missingKeyVersions,
    retirementSafe: pendingRotationRecords === 0,
    batchSizeDefault: DEFAULT_ROTATION_BATCH_SIZE,
    batchSizeMaximum: MAX_ROTATION_BATCH_SIZE,
  };
}

export async function rotateTenantClinicalKeyBatch(client, tenantId, actor, requestedBatchSize = DEFAULT_ROTATION_BATCH_SIZE) {
  // Hold a tenant-row shared lock for the whole transaction. KMS provisioning
  // and data-key version activation take UPDATE locks, so this batch cannot
  // mix two active versions halfway through its work.
  await client.query("SELECT tenant_id FROM tenants WHERE tenant_id = $1 FOR SHARE", [tenantId]);
  const config = await requireActiveConfiguration(client, tenantId);
  const batchSize = Number.isInteger(requestedBatchSize)
    ? Math.max(1, Math.min(MAX_ROTATION_BATCH_SIZE, requestedBatchSize))
    : DEFAULT_ROTATION_BATCH_SIZE;
  const before = await getTenantClinicalKeyRotationStatus(client, tenantId);
  if (before.missingKeyVersions.length) {
    throw new PcrEncryptionConfigurationError("One or more older clinical key versions are missing. Restore those exact keys before rotation; do not discard or replace them.");
  }
  const rows = (await client.query(
    `SELECT d.pcr_id, d.encrypted_payload, d.key_version, d.revision
       FROM pcr_clinical_details d
       JOIN patient_care_records p ON p.pcr_id = d.pcr_id AND p.tenant_id = d.tenant_id
      WHERE d.tenant_id = $1 AND d.key_version <> $2 AND p.finalized_at IS NULL
      ORDER BY d.updated_at ASC, d.pcr_id ASC
      LIMIT $3 FOR UPDATE OF d SKIP LOCKED`,
    [tenantId, config.activeVersion, batchSize],
  )).rows;
  const keyCache = new Map();
  let rotatedCount = 0;
  try {
    for (const row of rows) {
      const fromVersion = Number(row.key_version);
      const clinicalValue = await decryptTenantPcrClinicalDetails(client, row.encrypted_payload, fromVersion, tenantId, row.pcr_id, keyCache);
      const replacement = await encryptTenantPcrClinicalDetails(client, clinicalValue, tenantId, row.pcr_id, keyCache);
      const updated = await client.query(
        `UPDATE pcr_clinical_details SET encrypted_payload = $3, key_version = $4
          WHERE pcr_id = $1 AND tenant_id = $2 AND key_version = $5 RETURNING pcr_id`,
        [row.pcr_id, tenantId, replacement.encryptedPayload, replacement.keyVersion, fromVersion],
      );
      if (!updated.rowCount) continue;
      await auditChange(client, actor, "pcr_clinical_details", row.pcr_id, {
        operation: "clinical_key_rotation",
        fromKeyVersion: fromVersion,
        toKeyVersion: replacement.keyVersion,
        revision: Number(row.revision),
      });
      rotatedCount += 1;
    }
  } finally {
    for (const key of keyCache.values()) key.fill(0);
    keyCache.clear();
  }
  const after = await getTenantClinicalKeyRotationStatus(client, tenantId);
  return {
    rotatedCount,
    batchSize,
    eligibleWorkComplete: after.eligibleRecords === 0,
    retirementSafe: after.retirementSafe,
    status: after,
  };
}
