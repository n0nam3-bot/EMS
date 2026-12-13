# PCR Clinical Encryption — Key Provider, KMS and Rotation (EMS-0050/0051)

## Purpose

EMS-0050 adds a controlled key-provider boundary and a tenant-scoped, resumable rotation workflow for the existing EMS-0048 encrypted PCR clinical-details payload. It does not create a second clinical record store and does not change chart ownership, clinical permissions, PCR revisions, or finalized-chart rules.

## Provider boundary

`backend/backend_pcr_key_provider.js` is the provider boundary. The provider shipped in EMS-0050 remains an environment-backed versioned keyring using `EMS_PCR_ENCRYPTION_KEY_V<n>` and `EMS_PCR_ENCRYPTION_ACTIVE_VERSION`. It validates 256-bit hexadecimal master-key material and exposes status containing version numbers only. Key bytes are returned only to the backend crypto module and are never returned by an API or sent to the browser.

EMS-0050 alone is not a cloud KMS integration, HSM, key escrow, automated backup, or disaster-recovery service. The EMS-0051 candidate adds the separate AWS KMS envelope path documented in `PCR_CLINICAL_KMS.md`; it uses `tenants.encryption_key_ref` only after a tenant IT administrator configures a customer-managed key. EMS-0051 remains a candidate until hosted tests, approval and publication are complete. Do not describe EMS-0050 as managed cloud KMS or EMS-0051 as an operationally complete enterprise key-management/recovery service.

The EMS-0048 ciphertext contract is preserved: AES-256-GCM, fresh 96-bit nonce, 128-bit authentication tag, tenant-derived HKDF-SHA256 key and tenant/PCR associated data. Existing V1 and V2 records remain readable; the versioned provider supports the existing schema's key-version range 1–99.

## Rotation workflow

The IT-admin-only endpoints are:

- `GET /api/pcr/clinical-encryption/rotation-status`
- `POST /api/pcr/clinical-encryption/rotate` with `{ "confirm": true, "batchSize": 25 }`

The tenant comes exclusively from the authenticated session and is enforced through `withTenant()` and existing forced RLS. The API returns version/count metadata only; it never returns patient data, ciphertext or key material. The UI is visible only to a tenant `it_admin`; the backend enforces the role independently.

An EMS-0050 environment-key rotation request was one atomic database transaction and locked at most 50 eligible rows (`SKIP LOCKED`), decrypts each row using its recorded `key_version`, re-encrypts it under the active key version with a fresh nonce, updates only `encrypted_payload` and `key_version`, and writes a hash-chained metadata-only `audit_log` entry. It does not change the clinical `revision`, `updated_at`, `updated_by_user_id`, or clinical-detail event history. If decryption, re-encryption, audit insertion or the row update fails, the whole batch rolls back. Repeating a successful batch is safe; already-active rows are not selected again.

EMS-0051 KMS-aware data-key rotation uses smaller batches (default 5, maximum 10) to bound remote KMS calls. The KMS provider persists only KMS-encrypted data-key envelopes and uses an encryption context bound to EMS, purpose, tenant ID and key version. See `PCR_CLINICAL_KMS.md` for its separate migration and credential prerequisites.

## Finalized chart protection and retirement

Finalized PCRs are never rotated by this workflow. The current database trigger blocks every update to `pcr_clinical_details` once the parent PCR is finalized. The status endpoint counts these records separately and includes them in `pendingRotationRecords` and `retirementSafe` calculations. Therefore an old key cannot be considered safe to remove while any encrypted details row—finalized or not—still refers to it.

A finalized PCR retaining an old key version is not an error or a reason to weaken finalization. It remains readable only while its original key remains available. Any future migration of finalized clinical ciphertext requires a separately designed, approved retention/amendment and immutability policy; EMS-0050 does not bypass the existing database trigger.

If status reports a referenced old version as missing, rotation is blocked. Restore the exact original secret through the server's secret-management process; never generate a replacement key under an old version number. If an old key has been lost, the affected ciphertext may be unrecoverable. Do not remove an old secret merely because all currently eligible batches have completed.

## Operational steps

1. Provision the next versioned key on the server using the existing deployment secret-management process; retain all earlier versions.
2. Set `EMS_PCR_ENCRYPTION_ACTIVE_VERSION` to the new version only after the corresponding key is configured. Existing chart writes then use the new active version.
3. As an authenticated tenant IT administrator, inspect Clinical Keys status and resolve any missing-key warning before rotation.
4. Confirm and run bounded batches until `eligibleRecords` reaches zero.
5. Check `pendingRotationRecords`, protected finalized counts, audit-chain health and tested backup/recovery before any key retirement decision. `retirementSafe` only describes database references; it does not prove backups, exports, replicas or disaster-recovery copies have been re-encrypted.

## Limits and safety gates

- EMS-0050 itself required no schema change or production DDL. EMS-0051 is a separate database migration candidate that adds tenant KMS key-version storage, forced RLS, guarded functions and restricted runtime grants; it requires `requires_database:true` and separate explicit production approval after candidate tests.
- This release does not encrypt the existing vitals, procedures, medications, disposition or narrative resources. Those need a separate data-model and migration plan.
- EMS-0050 has no KMS. EMS-0051 proposes AWS KMS envelopes but has no workload identity, external escrow, independent envelope recovery, verified backup or disaster-recovery test; no real AWS smoke test has been run.
- No signature/object-storage, NEMSIS validation/submission, billing, or clinical decision-support change is included.
- The feature is not approval for real patient data or live clinical use. Security/privacy/regulatory review, managed KMS and tested recovery, end-to-end coverage of every clinical resource, operational acceptance and a separate go-live decision remain required.
