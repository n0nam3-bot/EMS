# Secure ePCR Clinical Record Foundation

**Release target:** EMS-0048  
**Status:** Applied in EMS-0048; production schema upgrade completed and post-publication EMS CI #139 passed. Not approved for live patient information.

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
- Master keys are 32-byte values represented as exactly 64 hexadecimal characters. The supported environment variable names are `EMS_PCR_ENCRYPTION_KEY_V1` and `EMS_PCR_ENCRYPTION_KEY_V2`. `EMS_PCR_ENCRYPTION_ACTIVE_VERSION` selects version `1` or `2` and defaults to `1`.
- Existing rows retain their stored key version. Decryption selects that version; new writes use the active version. Both old and new keys must remain configured while rows still depend on them.
- The service remains disabled unless `EMS_PCR_CLINICAL_ENABLED=true` and the active key is valid. A missing/invalid key or authentication failure blocks access; no plaintext fallback exists.

### Key-management limitations

This is a versioned, environment-managed master-key foundation with tenant-specific derivation. It is **not** a managed per-tenant KMS integration: the existing `tenants.encryption_key_ref` is not consumed by this increment. It does not include an automated data re-encryption/rotation job, escrow, key recovery, or tenant-specific key lifecycle. Losing a key makes the affected ciphertext irrecoverable. Do not remove an older key until all records using it have been migrated and independently verified. Never put key values in GitHub, this ZIP, source files, issue comments, chat, or logs. Configure secret values only in the approved hosting secret manager after the database release gate and independent reviews are complete.

## API behavior

- `GET /pcr/:id/clinical-details` returns the authorized chart's decrypted clinical fields and current revision. An empty resource is represented as revision `0` and is not yet persisted.
- `PUT /pcr/:id/clinical-details` requires `expectedRevision`, `patient`, and `assessment`. It validates the allow-listed fields and bounded lengths, encrypts before persistence, locks an existing row, and returns HTTP `409` on a stale/concurrent revision rather than silently overwriting newer data.
- `GET /pcr/:id/clinical-details/history` returns at most 25 metadata-only revisions. Patient values and ciphertext are not returned.
- A save is not shown as confirmed by the UI until the client fetches the server record again and compares the persisted fields with the submitted fields. A mismatch blocks editing and displays an explicit recovery warning. The UI also protects against a late response from a previously selected chart overwriting the currently selected chart.
- The UI never writes these clinical fields to localStorage, sessionStorage, or IndexedDB. Demo values are invented, read-only and never sent to the API.

## Migration and release gate

The idempotent upgrade is defined in `backend/scripts/upgrade_pcr_clinical.js` so the Protocol v3 archive does not contain a prohibited raw `.sql` file. Both the normal first-run migration path and existing-database upgrade runner invoke it after the established PCR finalization schema exists.

The package declares `requires_database: true`. Uploading it starts Protocol v3 candidate preflight against the disposable PostgreSQL 16 + PostGIS service, including the complete backend suite, web suite, and production web build. The workflow then stops at the explicit production-DDL approval gate. With approval left false, no production migration, account reset, source publication, or version advance occurs.

**Do not enable `EMS_PCR_CLINICAL_ENABLED` or use live patient information merely because candidate tests pass.** Before production enablement, the owner must separately review the migration, key lifecycle, backup/restore and disaster-recovery procedure, privacy/security threat model, clinical content/validation, consent/retention requirements, and applicable regulatory obligations. These checks are not established by this candidate package.

## Acceptance criteria

- Crypto unit tests cover round-trip encryption, fresh nonces, tenant/PCR context binding, ciphertext tampering, versioned keys, and fail-closed configuration.
- Disposable PostGIS integration tests cover tenant isolation for both tables, cross-tenant parent binding, runtime privileges, and finalized-PCR immutability.
- Schema contract tests verify forced RLS, composite tenant-bound foreign keys, append-only grants, finalization triggers, and metadata-only events.
- Web contract tests verify existing-PCR attachment, optimistic revision writes, server read-back, no browser storage, read-only demo data, clinical-only navigation, theme-aware controls, and phone layout.
- Hosted Protocol v3 preflight must still pass every existing backend and web test plus the production build. Local syntax/unit checks alone are not hosted acceptance.

## Known follow-on work

1. Managed per-tenant KMS/key-reference integration, escrow/recovery, and tested automated re-encryption/rotation.
2. Encrypted snapshot retention or a separately governed amendment/history model if historical clinical values must be recoverable; the current event table is metadata-only.
3. Private object storage and signer authentication for signatures and attachments.
4. Structured, schema-versioned NEMSIS mapping with XSD/Schematron validation and real submission/reconciliation tests before any certification claim.
5. Clinical validation of required fields, terminology, medical decision support boundaries, and state/local protocol variation.
6. A complete privacy/security/regulatory review and a separate operational go-live decision.
