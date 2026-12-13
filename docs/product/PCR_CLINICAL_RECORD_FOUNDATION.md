# Secure ePCR Clinical Record Foundation

**Foundation release:** EMS-0048  
**Status:** EMS-0048 clinical-details foundation and EMS-0050 key-provider/rotation are applied. EMS-0051 is a database-changing candidate for tenant AWS KMS envelope encryption; it has not been migrated or published. Not approved for real patient information or live clinical use.

## Purpose and boundary

This increment extends an existing patient care record (PCR). It does not create a second chart, replace the existing ePCR workflow, or claim to deliver a complete NEMSIS-compliant record. It establishes the first server-backed, encrypted persistence boundary for patient-identifying details and a structured assessment/history section.

Included fields:

- Patient: full name, date of birth, sex, weight/units, allergies/reactions, home medications, and relevant medical/surgical history.
- Assessment: chief complaint, onset, provocation/palliation, quality, radiation, severity, symptom timeline, primary survey, secondary assessment, and mental-status/neurologic findings.
- Revision state: optimistic revision number, update timestamp, encryption-key version, and a metadata-only event trail.

The existing vitals, procedures, medications, disposition, narrative, and signatures workflows remain separate. This increment does not encrypt or change the storage model for those existing resources. It does not add signature/object storage, controlled-medication custody, NEMSIS certification/submission, billing, QA/QI decision actions, or role/permission changes.

## Authorization and tenant isolation

- New routes attach to the existing PCR identifier and use `chartAccess("edit")`.
- Only the assigned clinical crew member permitted by the existing PCR state rules can read or edit. QA/QI remains read-only on submitted charts and does not gain access through this feature. A finalized PCR remains immutable.
- Tenant and actor identity come from the authenticated server session, never request-body fields.
- Reads and writes run inside `withTenant`, which scopes tenant/user context to the database transaction.
- Both new tables enable and force row-level security. The encrypted-details row and revision events have a composite foreign key to `(pcr_id, tenant_id)` on the parent PCR.
- Runtime grants allow detail SELECT/INSERT/UPDATE and event SELECT/INSERT only. Runtime DELETE on details and UPDATE/DELETE on events are revoked. Finalization triggers reuse the existing `prevent_finalized_pcr_child_change()` database rule.
- The event table contains hashes and metadata only. It does not store plaintext patient fields or ciphertext snapshots and therefore is not a historical-record restore facility.

## Encryption design

- Payloads are serialized as JSON and encrypted server-side with AES-256-GCM.
- Each encryption uses a fresh 96-bit nonce and a 128-bit authentication tag. The stored bytea envelope is `nonce || tag || ciphertext`.
- HKDF-SHA-256 derives a tenant-specific AES key from a versioned 256-bit application master key, using the tenant ID as derivation salt and a fixed EMS clinical-record domain string as HKDF info. The tenant ID and PCR ID are also authenticated as AES-GCM associated data. Copying a ciphertext to another tenant or PCR therefore fails authentication.
- Master keys are 32-byte values represented as exactly 64 hexadecimal characters. The EMS-0048 implementation initially supported `EMS_PCR_ENCRYPTION_KEY_V1` and `V2`. EMS-0050 introduces `backend/backend_pcr_key_provider.js` and extends the environment-backed versioned keyring to `EMS_PCR_ENCRYPTION_KEY_V1` through `V99`; `EMS_PCR_ENCRYPTION_ACTIVE_VERSION` selects the active version from 1–99 and defaults to 1. Key status returns versions only, never key bytes.
- Existing rows retain their stored key version. Decryption selects that version; new writes use the active version. Both old and new keys must remain configured while rows still depend on them.
- The service remains disabled unless `EMS_PCR_CLINICAL_ENABLED=true` and the active key is valid. A missing/invalid key or authentication failure blocks access; no plaintext fallback exists.

### Key-management limitations

EMS-0050 provides an environment-managed, versioned master-key provider and bounded rotation for eligible non-finalized clinical-details rows. EMS-0051 proposes an AWS KMS envelope provider that uses the existing `tenants.encryption_key_ref`, stores KMS-encrypted data-key envelopes per tenant and enforces tenant-tagged customer-managed keys. EMS-0051 is still a candidate and has not had its production migration run. It supports static server-side AWS credentials only; workload identity, escrow, verified backup/restore and disaster-recovery drills remain open. See `PCR_CLINICAL_KEY_ROTATION.md` and `PCR_CLINICAL_KMS.md`. Losing a key or envelope can make affected ciphertext unavailable or irrecoverable. Never put key values, AWS credentials or envelopes in GitHub, ZIPs, source files, issue comments, chat, browser storage or logs; configure secrets only through the approved hosting secret manager.

## API behavior

- `GET /pcr/:id/clinical-details` returns the authorized chart's decrypted clinical fields and current revision. An empty resource is represented as revision `0` and is not yet persisted.
- `PUT /pcr/:id/clinical-details` requires `expectedRevision`, `patient`, and `assessment`. It validates the allow-listed fields and bounded lengths, encrypts before persistence, locks an existing row, and returns HTTP `409` on a stale/concurrent revision rather than silently overwriting newer data.
- `GET /pcr/:id/clinical-details/history` returns at most 25 metadata-only revisions. Patient values and ciphertext are not returned.
- EMS-0050 adds tenant IT-admin-only rotation status and batch endpoints; EMS-0051 adds tenant IT-admin-only KMS status/configuration/data-key rotation endpoints. See `PCR_CLINICAL_KEY_ROTATION.md` and `PCR_CLINICAL_KMS.md`.
- A save is not shown as confirmed by the UI until the client fetches the server record again and compares the persisted fields with the submitted fields. A mismatch blocks editing and displays an explicit recovery warning. The UI also protects against a late response from a previously selected chart overwriting the currently selected chart.
- The UI never writes these clinical fields to localStorage, sessionStorage, or IndexedDB. Demo values are invented, read-only and never sent to the API.

## Migration and release gate

The idempotent upgrade is defined in `backend/scripts/upgrade_pcr_clinical.js` so the Protocol v3 archive does not contain a prohibited raw `.sql` file. Both the normal first-run migration path and existing-database upgrade runner invoke it after the established PCR finalization schema exists.

EMS-0048 declared `requires_database: true` and completed its separately approved production upgrade. EMS-0050 reused existing clinical tables and declared `requires_database: false`. EMS-0051 adds tenant KMS configuration and wrapped-key tables, RLS policies, guarded database functions and runtime grant changes; its manifest must declare `requires_database: true`. Candidate Postgres 16 + PostGIS integration, full web suite and production build must pass before a separate explicit owner approval for production DDL.

**Do not enable `EMS_PCR_CLINICAL_ENABLED` or use live patient information merely because candidate tests pass.** Before production enablement, the owner must separately review the migration, key lifecycle, backup/restore and disaster-recovery procedure, privacy/security threat model, clinical content/validation, consent/retention requirements, and applicable regulatory obligations. These checks are not established by this candidate package.

## Acceptance criteria

- Crypto unit tests cover round-trip encryption, fresh nonces, tenant/PCR context binding, ciphertext tampering, versioned keys, and fail-closed configuration.
- Disposable PostGIS integration tests cover tenant isolation for both tables, cross-tenant parent binding, runtime privileges, and finalized-PCR immutability.
- Schema contract tests verify forced RLS, composite tenant-bound foreign keys, append-only grants, finalization triggers, and metadata-only events.
- Web contract tests verify existing-PCR attachment, optimistic revision writes, server read-back, no browser storage, read-only demo data, clinical-only navigation, theme-aware controls, and phone layout.
- Hosted Protocol v3 preflight must still pass every existing backend and web test plus the production build. Local syntax/unit checks alone are not hosted acceptance.

## EMS-0050 rotation and EMS-0051 KMS rules

- Rotation is a tenant IT-admin maintenance operation, not a clinical edit. It updates only `encrypted_payload` and `key_version`; it does not change clinical revision, `updated_at`, `updated_by_user_id` or the clinical-detail event history.
- Each EMS-0050 environment-key batch was one atomic `withTenant()` transaction, default 25 and max 50. EMS-0051 KMS-aware batches use default 5 and max 10 because each record may require remote KMS calls; both use row locks with `SKIP LOCKED`. Audit entries contain only operation, source/destination key versions and clinical revision. A failed batch rolls back fully.
- Finalized PCR rows are excluded. The existing database trigger blocks all updates to finalized charts. Finalized rows on an old key remain in `pendingRotationRecords` and prevent `retirementSafe`; their old key must remain configured until a separately governed policy addresses those immutable rows.
- Missing referenced old key versions block rotation. Restore the exact original key from the approved secret-management process; never generate a replacement under an old version number. `retirementSafe` checks live database rows only, not backups, exports, replicas or recovery copies.
- EMS-0051 is a candidate integration only. It does not configure AWS IAM/CMK policies, create keys, provide workload identity, escrow, independent envelope recovery, verified backup/restore or disaster-recovery testing. No real AWS account smoke test is claimed.

Known follow-on work:

1. Operationalize tenant KMS using workload identity, reviewed IAM/key policies, key custody and independent envelope recovery; verify backup/restore and disaster-recovery procedures.
2. A governed retention/amendment approach for any finalized ciphertext that must move between key versions without bypassing immutability.
3. Encryption of existing vitals, procedures, medications, disposition and narrative resources, with a separate data model, migration and access review.
4. Private object storage and signer authentication for signatures and attachments.
5. Structured, schema-versioned NEMSIS mapping with XSD/Schematron validation and real submission/reconciliation tests before any certification claim.
6. Clinical validation of required fields, terminology, medical decision support boundaries, state/local protocol variation, and a complete privacy/security/regulatory review before a separate operational go-live decision.
