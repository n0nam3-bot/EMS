// backend_routes_pcr_detail.js
// Protected PCR sub-resources. Clinical details are encrypted before they
// enter PostgreSQL; the event table stores hashes and audit metadata only.
import express from "express";
import { createHash } from "node:crypto";
import { withTenant } from "./backend_db.js";
import { requireAuth, requireRole } from "./backend_auth.js";
import { chartAccess } from "./backend_pcr_access.js";
import { auditView } from "./backend_audit.js";
import { getTenantClinicalKeyRotationStatus, rotateTenantClinicalKeyBatch, DEFAULT_ROTATION_BATCH_SIZE, MAX_ROTATION_BATCH_SIZE } from "./backend_pcr_key_rotation.js";
import { configureTenantClinicalKms, getTenantClinicalEncryptionStatus, rotateTenantKmsDataKey, decryptTenantPcrClinicalDetails, encryptTenantPcrClinicalDetails } from "./backend_pcr_kms.js";
import {
  PcrClinicalIntegrityError,
  PcrEncryptionConfigurationError,
} from "./backend_pcr_crypto.js";

const router = express.Router();
router.use(requireAuth);

const EMPTY_DETAILS = Object.freeze({ patient: {}, assessment: {} });
const PATIENT_FIELDS = Object.freeze({
  fullName: 160,
  dateOfBirth: 10,
  sex: 40,
  weight: 40,
  allergies: 2000,
  homeMedications: 2000,
  pastMedicalHistory: 3000,
});
const ASSESSMENT_FIELDS = Object.freeze({
  chiefComplaint: 500,
  onset: 300,
  provocation: 300,
  quality: 300,
  radiation: 300,
  severity: 100,
  symptomTime: 160,
  primarySurvey: 2000,
  secondarySurvey: 3000,
  mentalStatus: 500,
});

function featureEnabled() {
  return process.env.EMS_PCR_CLINICAL_ENABLED === "true";
}

function normalizeSection(value, allowedFields, name) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw Object.assign(new Error(`${name} must be an object.`), { status: 400 });
  }
  for (const key of Object.keys(value)) {
    if (!Object.hasOwn(allowedFields, key)) {
      throw Object.assign(new Error(`Unsupported ${name.toLowerCase()} field.`), { status: 400 });
    }
  }
  const normalized = {};
  for (const [key, maxLength] of Object.entries(allowedFields)) {
    const field = value[key] ?? "";
    if (typeof field !== "string" || field.length > maxLength) {
      throw Object.assign(new Error(`${key} must be text no longer than ${maxLength} characters.`), { status: 400 });
    }
    normalized[key] = field;
  }
  return normalized;
}

function normalizePayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw Object.assign(new Error("A clinical record payload is required."), { status: 400 });
  }
  const expectedRevision = body.expectedRevision;
  if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0) {
    throw Object.assign(new Error("expectedRevision must be a non-negative integer."), { status: 400 });
  }
  const patient = normalizeSection(body.patient, PATIENT_FIELDS, "Patient");
  const assessment = normalizeSection(body.assessment, ASSESSMENT_FIELDS, "Assessment");
  const json = JSON.stringify({ patient, assessment });
  if (Buffer.byteLength(json, "utf8") > 16_000) {
    throw Object.assign(new Error("The clinical record is too large."), { status: 413 });
  }
  return { expectedRevision, value: { patient, assessment } };
}

function sendClinicalError(res, error) {
  if (error?.status) return res.status(error.status).json({ error: error.message });
  if (error instanceof PcrEncryptionConfigurationError || error?.code === "AWS_KMS_CONFIG" || error?.code === "AWS_KMS_REQUEST") {
    return res.status(503).json({ error: "Encrypted clinical records are not enabled or the managed key service is unavailable." });
  }
  if (error instanceof PcrClinicalIntegrityError) {
    return res.status(503).json({ error: "The stored clinical record failed its integrity check. Access has been blocked; contact an administrator." });
  }
  if (error?.code === "23505") {
    return res.status(409).json({ error: "This chart was updated by another session. Reload the clinical record before saving." });
  }
  // Never return SQL, ciphertext, patient values or key/configuration details.
  return res.status(500).json({ error: "The clinical-record request could not be completed." });
}

function requireClinicalFeature(res) {
  if (featureEnabled()) return true;
  res.status(503).json({ error: "Encrypted clinical records are disabled until an administrator completes the security configuration." });
  return false;
}

router.post("/pcr/:id/procedures", chartAccess("edit"), async (req, res) => {
  try {
    const { procedureName, performedByCrewMemberId, outcome, notes } = req.body;
    const result = await withTenant(req.user.tenantId, (client) =>
      client.query(
        `INSERT INTO pcr_procedures (tenant_id, pcr_id, procedure_name, performed_at, performed_by_crew_member_id, outcome, notes)
         VALUES ($1, $2, $3, now(), $4, $5, $6) RETURNING *`,
        [req.user.tenantId, req.params.id, procedureName, performedByCrewMemberId || null, outcome || null, notes || null]
      )
    );
    res.status(201).json(result.rows[0]);
  } catch (error) { sendClinicalError(res, error); }
});

router.post("/pcr/:id/medications", chartAccess("edit"), async (req, res) => {
  try {
    const { drugName, dose, route, administeredByCrewMemberId, controlledSubstanceLogId, patientResponse } = req.body;
    const result = await withTenant(req.user.tenantId, (client) =>
      client.query(
        `INSERT INTO pcr_medications (tenant_id, pcr_id, drug_name, dose, route, administered_at, administered_by_crew_member_id, controlled_substance_log_id, patient_response)
         VALUES ($1, $2, $3, $4, $5, now(), $6, $7, $8) RETURNING *`,
        [req.user.tenantId, req.params.id, drugName, dose, route, administeredByCrewMemberId || null, controlledSubstanceLogId || null, patientResponse || null]
      )
    );
    res.status(201).json(result.rows[0]);
  } catch (error) { sendClinicalError(res, error); }
});

// pcr_disposition has one row per chart; this is an idempotent upsert.
router.put("/pcr/:id/disposition", chartAccess("edit"), async (req, res) => {
  try {
    const { dispositionType, destinationFacilityId, transferOfCareTo, primaryImpression, secondaryImpressions, mechanismOfInjury } = req.body;
    const result = await withTenant(req.user.tenantId, (client) =>
      client.query(
        `INSERT INTO pcr_disposition (pcr_id, tenant_id, disposition_type, destination_facility_id, transfer_of_care_to, primary_impression, secondary_impressions, mechanism_of_injury)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (pcr_id) DO UPDATE SET
           disposition_type = EXCLUDED.disposition_type,
           destination_facility_id = EXCLUDED.destination_facility_id,
           transfer_of_care_to = EXCLUDED.transfer_of_care_to,
           primary_impression = EXCLUDED.primary_impression,
           secondary_impressions = EXCLUDED.secondary_impressions,
           mechanism_of_injury = EXCLUDED.mechanism_of_injury,
           updated_at = now()
         RETURNING *`,
        [req.params.id, req.user.tenantId, dispositionType, destinationFacilityId || null, transferOfCareTo || null, primaryImpression || null, secondaryImpressions || null, mechanismOfInjury || null]
      )
    );
    res.json(result.rows[0]);
  } catch (error) { sendClinicalError(res, error); }
});


// Key lifecycle controls are deliberately separate from chart editing. Only
// the tenant's IT administrator can inspect status or start one bounded batch.
// The tenant identity always comes from the authenticated session.
router.get("/pcr/clinical-encryption/rotation-status", requireRole("it_admin"), async (req, res) => {
  if (!requireClinicalFeature(res)) return;
  try {
    const status = await withTenant(req.user.tenantId, async (client) => {
      const result = await getTenantClinicalKeyRotationStatus(client, req.user.tenantId);
      await auditView(client, req.user, "pcr_clinical_details", null, {
        resource: "clinical_key_rotation_status",
        pendingRotationRecords: result.pendingRotationRecords,
        protectedFinalizedRecords: result.protectedFinalizedRecords,
      });
      return result;
    });
    res.json(status);
  } catch (error) { sendClinicalError(res, error); }
});

router.post("/pcr/clinical-encryption/rotate", requireRole("it_admin"), async (req, res) => {
  if (!requireClinicalFeature(res)) return;
  if (req.body?.confirm !== true) {
    return res.status(400).json({ error: "Explicit confirmation is required to rotate the next bounded batch." });
  }
  const requestedBatchSize = req.body?.batchSize ?? DEFAULT_ROTATION_BATCH_SIZE;
  if (!Number.isInteger(requestedBatchSize) || requestedBatchSize < 1 || requestedBatchSize > MAX_ROTATION_BATCH_SIZE) {
    return res.status(400).json({ error: `batchSize must be an integer from 1 to ${MAX_ROTATION_BATCH_SIZE}.` });
  }
  try {
    const result = await withTenant(req.user.tenantId, (client) =>
      rotateTenantClinicalKeyBatch(client, req.user.tenantId, req.user, requestedBatchSize)
    );
    res.json(result);
  } catch (error) { sendClinicalError(res, error); }
});

// Tenant-managed KMS provisioning never accepts credentials from the browser.
// The server uses deployment credentials; the request carries only a canonical
// customer-managed key ARN and a separate explicit confirmation.
router.get("/pcr/clinical-encryption/kms-status", requireRole("it_admin"), async (req, res) => {
  if (!requireClinicalFeature(res)) return;
  try {
    const status = await withTenant(req.user.tenantId, async (client) => {
      const result = await getTenantClinicalEncryptionStatus(client, req.user.tenantId);
      await auditView(client, req.user, "tenant_clinical_kms_config", req.user.tenantId, {
        resource: "clinical_kms_status", provider: result.provider, kmsConfigured: result.kmsConfigured,
        activeVersion: result.activeVersion,
      });
      return result;
    });
    res.json({
      provider: status.provider,
      kmsConfigured: status.kmsConfigured,
      kmsRegion: status.kmsRegion,
      activeVersion: status.activeVersion,
      configuredVersions: status.configuredVersions,
      configured: status.configured,
    });
  } catch (error) { sendClinicalError(res, error); }
});

router.post("/pcr/clinical-encryption/kms/configure", requireRole("it_admin"), async (req, res) => {
  if (!requireClinicalFeature(res)) return;
  if (req.body?.confirm !== true) return res.status(400).json({ error: "Explicit confirmation is required to configure the tenant KMS key." });
  if (typeof req.body?.keyArn !== "string" || req.body.keyArn.length > 256) return res.status(400).json({ error: "A valid AWS KMS customer-managed key ARN is required." });
  try {
    const result = await withTenant(req.user.tenantId, (client) => configureTenantClinicalKms(client, req.user.tenantId, req.user, req.body.keyArn));
    res.status(201).json(result);
  } catch (error) { sendClinicalError(res, error); }
});

router.post("/pcr/clinical-encryption/kms/rotate", requireRole("it_admin"), async (req, res) => {
  if (!requireClinicalFeature(res)) return;
  if (req.body?.confirm !== true) return res.status(400).json({ error: "Explicit confirmation is required to rotate the tenant KMS data key." });
  try {
    const result = await withTenant(req.user.tenantId, (client) => rotateTenantKmsDataKey(client, req.user.tenantId, req.user));
    res.json(result);
  } catch (error) { sendClinicalError(res, error); }
});

// The protected details resource is attached to the existing PCR id. Values
// are decrypted only inside this crew-authorized, tenant-scoped request.
router.get("/pcr/:id/clinical-details", chartAccess("edit"), async (req, res) => {
  if (!requireClinicalFeature(res)) return;
  try {
    const result = await withTenant(req.user.tenantId, async (client) => {
      const row = (await client.query(
        `SELECT encrypted_payload, key_version, revision, updated_at
           FROM pcr_clinical_details WHERE pcr_id = $1 AND tenant_id = $2`,
        [req.params.id, req.user.tenantId]
      )).rows[0];
      await auditView(client, req.user, "pcr_clinical_details", req.params.id, {
        resource: "encrypted_clinical_details",
        revision: row?.revision ?? 0,
      });
      const encryption = await getTenantClinicalEncryptionStatus(client, req.user.tenantId);
      if (!row) {
        return { ...EMPTY_DETAILS, revision: 0, persisted: false, updatedAt: null, encryptionConfigured: encryption.configured };
      }
      const value = await decryptTenantPcrClinicalDetails(client, row.encrypted_payload, row.key_version, req.user.tenantId, req.params.id);
      return {
        patient: value.patient,
        assessment: value.assessment,
        revision: row.revision,
        persisted: true,
        updatedAt: row.updated_at,
        encryptionConfigured: encryption.configured,
      };
    });
    res.json(result);
  } catch (error) { sendClinicalError(res, error); }
});

router.put("/pcr/:id/clinical-details", chartAccess("edit"), async (req, res) => {
  if (!requireClinicalFeature(res)) return;
  try {
    const { expectedRevision, value } = normalizePayload(req.body);
    const result = await withTenant(req.user.tenantId, async (client) => {
      const current = (await client.query(
        `SELECT revision FROM pcr_clinical_details
          WHERE pcr_id = $1 AND tenant_id = $2 FOR UPDATE`,
        [req.params.id, req.user.tenantId]
      )).rows[0];
      if ((current?.revision ?? 0) !== expectedRevision) {
        return { conflict: true, currentRevision: current?.revision ?? 0 };
      }
      const { encryptedPayload, keyVersion } = await encryptTenantPcrClinicalDetails(client, value, req.user.tenantId, req.params.id);
      const payloadHash = createHash("sha256").update(encryptedPayload).digest("hex");
      const nextRevision = expectedRevision + 1;
      let updated;
      if (current) {
        updated = (await client.query(
          `UPDATE pcr_clinical_details
              SET encrypted_payload = $3, key_version = $4, revision = $5,
                  updated_by_user_id = $6, updated_at = now()
            WHERE pcr_id = $1 AND tenant_id = $2
            RETURNING revision, updated_at`,
          [req.params.id, req.user.tenantId, encryptedPayload, keyVersion, nextRevision, req.user.userId]
        )).rows[0];
      } else {
        updated = (await client.query(
          `INSERT INTO pcr_clinical_details
             (pcr_id, tenant_id, encrypted_payload, key_version, revision, updated_by_user_id)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (pcr_id) DO NOTHING
           RETURNING revision, updated_at`,
          [req.params.id, req.user.tenantId, encryptedPayload, keyVersion, nextRevision, req.user.userId]
        )).rows[0];
      }
      if (!updated) {
        const latest = (await client.query(
          `SELECT revision FROM pcr_clinical_details WHERE pcr_id = $1 AND tenant_id = $2`,
          [req.params.id, req.user.tenantId]
        )).rows[0];
        return { conflict: true, currentRevision: latest?.revision ?? expectedRevision + 1 };
      }
      await client.query(
        `INSERT INTO pcr_clinical_detail_events
           (pcr_id, tenant_id, revision, key_version, payload_sha256, actor_user_id, action)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [req.params.id, req.user.tenantId, nextRevision, keyVersion, payloadHash, req.user.userId, current ? "updated" : "created"]
      );
      return { conflict: false, revision: updated.revision, updatedAt: updated.updated_at };
    });
    if (result.conflict) {
      return res.status(409).json({ error: "This chart was updated by another session. Reload before saving.", conflict: result.currentRevision });
    }
    res.json(result);
  } catch (error) { sendClinicalError(res, error); }
});

// History deliberately exposes metadata only. Neither ciphertext nor patient
// content is returned by this endpoint.
router.get("/pcr/:id/clinical-details/history", chartAccess("edit"), async (req, res) => {
  if (!requireClinicalFeature(res)) return;
  try {
    const history = await withTenant(req.user.tenantId, async (client) => {
      const rows = (await client.query(
        `SELECT revision, key_version, payload_sha256, action, occurred_at
           FROM pcr_clinical_detail_events
          WHERE pcr_id = $1 AND tenant_id = $2
          ORDER BY revision DESC LIMIT 25`,
        [req.params.id, req.user.tenantId]
      )).rows;
      await auditView(client, req.user, "pcr_clinical_detail_events", req.params.id, {
        resource: "encrypted_clinical_detail_history",
        revisionsReturned: rows.length,
      });
      return rows;
    });
    res.json({ events: history });
  } catch (error) { sendClinicalError(res, error); }
});

export default router;
