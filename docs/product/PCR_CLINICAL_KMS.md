# Tenant Clinical AWS KMS Envelope Encryption (EMS-0051 candidate)

## Purpose and release status

EMS-0051 is a candidate migration that adds an AWS KMS envelope provider for the existing encrypted PCR clinical-details payload. The applied application baseline remains EMS-0050 (`a458ce5b113ad46084affcf9c8ffd232772680e1`). No EMS-0051 production migration has been run. Candidate validation and a separate explicit owner approval are required before production DDL.

This increment is intentionally limited to the existing `pcr_clinical_details` encrypted payload. It does not encrypt the separate vitals, procedures, medications, disposition or narrative resources; it does not add signatures, attachment storage, NEMSIS certification/submission, billing or clinical decision support. EMS remains not approved for real patient or staff information.

## Architecture

- `backend/backend_aws_kms.js` is a small AWS KMS JSON-protocol client using Node built-ins and SigV4. AWS credentials are read only from server environment variables; no AWS SDK, browser credential, request-body secret or repository secret is used.
- The adapter supports static server-side credentials. Temporary `ASIA...` access keys require `AWS_SESSION_TOKEN`. Workload identity, STS role assumption and federated credential chains are not implemented.
- The tenant enters only a canonical immutable KMS customer-managed key ARN. Alias ARNs are resolved outside this API and are never persisted. The adapter verifies an enabled customer-managed symmetric `SYMMETRIC_DEFAULT` encryption key, region match, and exact `EMS-Tenant-Id` resource tag for the authenticated tenant. The selected key ARN is unique across tenants.
- KMS `GenerateDataKey` creates a 256-bit data key. PostgreSQL stores only its KMS-encrypted envelope in `tenant_clinical_kms_key_versions`; plaintext key buffers remain server-side and are zeroed after use. KMS encryption context includes application, purpose, tenant ID and clinical key version.
- The existing EMS-0048 ciphertext layout and AES-256-GCM/HKDF derivation remain unchanged. The KMS data key is the versioned master key input; tenant and PCR identifiers remain authenticated as associated data. Legacy environment-key ciphertext is preserved and remains readable only while every referenced legacy key is still configured.
- Before enabling KMS, provisioning checks every distinct key version referenced by existing clinical-details rows. It fails closed if any legacy version is unavailable; it does not rewrite existing rows during setup.
- Once KMS is configured, a missing wrapped data-key envelope or an unavailable KMS connection blocks access. It does not fall back to environment keys for KMS-managed versions.
- Tenant-row locks serialize provisioning/key-version activation with new encrypted chart writes. Bounded clinical re-encryption uses the existing tenant scope and `SKIP LOCKED`; finalized PCRs remain excluded and protected by the existing database trigger.

## Database controls

The idempotent migration in `backend/scripts/upgrade_pcr_kms.js` adds tenant-owned key configuration and wrapped-key-version tables. Both use forced RLS and tenant-scoped policies. The migration enforces a canonical per-tenant KMS key ARN, actor/tenant foreign keys, unique key assignment, append-only envelope records, immutable provider identity and monotonic active key versions. A prerequisite composite user/tenant uniqueness target is added idempotently before it is referenced.

The runtime role has SELECT-only access to KMS configuration/envelope tables and executes narrowly scoped SECURITY DEFINER functions that verify authenticated tenant/user context, active tenant status and active IT-admin role. Direct runtime changes to `tenants.encryption_key_ref`, direct envelope DML and direct active-version changes are blocked. The ordinary application role is not given KMS key material or broad KMS table write privileges.

Both `backend/migrate.js` (fresh install) and `backend/scripts/run_upgrade.js` (existing database) apply the migration in the established order. The migration is not a raw `.sql` archive member; it is embedded in the JS upgrade module as required by Protocol v3.

## Operational prerequisites and limits

Before a tenant can provision a key, the hosting environment must be configured with a server-side AWS principal limited to these KMS actions on the explicitly approved customer-managed keys: `kms:DescribeKey`, `kms:ListResourceTags`, `kms:GenerateDataKey`, and `kms:Decrypt`. Do not grant EMS `kms:CreateKey`, `kms:PutKeyPolicy`, `kms:TagResource`, `kms:UntagResource`, `kms:DisableKey`, or `kms:ScheduleKeyDeletion` for this feature. Key policies should constrain the encryption context (`Application=EMS`, `Purpose=pcr-clinical-details`, and the exact tenant UUID); control who can change the `EMS-Tenant-Id` resource tag; and avoid wildcard access to unrelated CMKs.

The hosting environment also needs `AWS_REGION` (or `AWS_DEFAULT_REGION`), `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, and when applicable `AWS_SESSION_TOKEN`. The selected AWS key must carry `EMS-Tenant-Id=<authenticated tenant UUID>`. No AWS secret or key bytes belong in the UI, GitHub, ZIP, source, logs or support messages.

This candidate has no real AWS account smoke test. Its AWS protocol tests use mocked responses. It does not create CMKs, set their policies/tags, configure IAM, provide workload identity, escrow or key custody, export/recover envelopes independently, prove cloud backup/restore, or run a disaster-recovery drill. KMS key disablement, revocation, deletion and account loss can make protected data unavailable. Existing finalized PCRs and backups may retain old key dependencies; do not retire any old key based only on a live-database row count.

## Required acceptance

- AWS protocol tests: SigV4 request construction, session-token signing, immutable ARN parsing, customer-managed symmetric-key validation, tenant tag check, mocked GenerateDataKey/Decrypt and fail-closed service errors.
- Crypto tests: AES-GCM round trip, nonce uniqueness, tenant/PCR associated-data binding, tamper rejection, legacy V1–V99 compatibility and key-buffer zeroing.
- Disposable PostgreSQL 16 + PostGIS tests: fresh and existing migration paths, idempotence, forced RLS, cross-tenant isolation, unique key binding, IT-admin/active-tenant checks, runtime privilege denial, envelope immutability, legacy-key recovery, missing-envelope fail-closed behavior, provisioning/write concurrency and finalized-PCR immutability.
- Full existing backend integration suite, full web test suite and production build. Candidate preflight is not post-publication CI, Vercel deployment verification, live `/api/version`, AWS smoke test, owner phone acceptance or go-live approval.

No production database migration may run until the complete candidate checks pass and the owner separately authorizes the exact EMS-0051 production migration. Even after publication, this feature is not approval to use real patient/staff data.
