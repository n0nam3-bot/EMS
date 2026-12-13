<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0051","release_sequence":51,"revision":51} -->
# EMS Handoff — Current Project State

## 0.1 Mandatory source verification

Before every task or release:
1. Resolve the full 40-character `main` SHA. Prefer `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main` or a full Git fetch. If Git transport is unavailable, follow the public-source fallback: fetch a cache-busted `https://github.com/n0nam3-bot/EMS/commit/main.patch?cachebust=<unique>` and verify its first `From <SHA>` line, subject, date and parent. Do not infer the head from a cached branch page or an upload-only commit.
2. Read the complete SHA-pinned `HANDOFF.md`, `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, `docs/architecture/SOURCE_INVENTORY.md`, `version.json`, `.ems-project.json`, the latest deployment receipt, latest release audit and `.github/workflows/update-and-setup.yml`.
3. Follow the roadmap, audits and inventories those documents point to. Compare the latest changelog with immutable Git history; read diffs for commits newer than the last applied release.
4. Reconcile immutable HEAD, version marker, registry, receipt, candidate preflight, post-publication CI, Vercel Production source and live `/api/version`. These are separate evidence states. Do not present one as proof of another.
5. Before deleting, renaming or moving any path, inspect the live Protocol v3 workflow and prove the manifest, backup semantics and exact ZIP membership match it.

The public repository is the source of truth. A failed clone is not a reason to request a ZIP, local Git, a plugin or repository access from the owner. Use the public raw-file / cache-busted commit-patch fallback. The owner works through the GitHub web UI on a phone: deliver one validated Protocol v3 ZIP for `uploads/`; do not require local Git, extraction or individual-file uploads. Do not commit to the repository on the owner's behalf.

## 0.2 Applied source baseline — EMS-0050

- Verified immutable `main` apply commit: `a458ce5b113ad46084affcf9c8ffd232772680e1`, subject `Apply EMS-0050 (validated EMS update)`, parent `8a0c77b9cf8a32a2b86dda00e4f8608f564eb79d`.
- Root `version.json`: **EMS-0050**, sequence 50, backend build 21. `.ems-project.json`: HANDOFF revision 50, registry state `applied`, Protocol v3.
- EMS-0050 archive: `EMS-0050-tenant-clinical-key-rotation.zip`; SHA-256 `05e7a4a6bd1992e225fb8502ba2bf074feb2f0536b2b7857eefbf0516cbd4223`; receipt `releases/EMS-0050/deployment-receipt.json`; GitHub validation run `49044263537`.
- The EMS-0050 receipt records candidate backend/PostgreSQL 16 + PostGIS tests, all web tests and production build passed. `requires_database:false`; no production DDL was required.
- Post-publication EMS CI on the exact EMS-0050 apply commit, Vercel Production source alignment, live `/api/version` and owner phone/browser acceptance are not independently verified in this handoff. Do not claim those gates passed.
- The current root HANDOFF on the EMS-0050 baseline contains three preserved overlapping historical blocks. EMS-0051 uses Protocol v3 `clean-replace-with-backup`; the updater must preserve the exact full pre-cleanup HANDOFF at `releases/EMS-0051/HANDOFF-BEFORE-CLEANUP.md`. The embedded `.ems-handoff-base.md` contains only the exact EMS-0050 metadata marker required by that strategy.

## 0.3 EMS-0051 candidate — Tenant Clinical KMS Integration

- Candidate release: **EMS-0051**, sequence 51, HANDOFF revision 51, backend build 22. Source base commit: `a458ce5b113ad46084affcf9c8ffd232772680e1`.
- The feature extends the EMS-0048 encrypted PCR clinical-details resource and EMS-0050 key provider/rotation service. It adds an AWS KMS adapter, per-tenant wrapped key-version storage, IT-admin-only key-reference/provisioning controls, database-enforced key-reference restrictions, and a KMS-specific fail-closed/recovery path.
- The existing ciphertext format remains AES-256-GCM with fresh 96-bit nonce, 128-bit tag, tenant-derived HKDF-SHA-256 key and tenant/PCR associated data. Existing V1–V99 environment-key ciphertext remains readable after the referenced old versions have been wrapped. KMS encryption context binds application, purpose, tenant and version.
- Alias ARNs are rejected; only an immutable customer-managed symmetric key ARN is accepted and persisted. The same canonical KMS key ARN cannot be assigned to more than one tenant. Only encrypted key envelopes are stored in PostgreSQL; plaintext key buffers remain server-side and are zeroed after use.
- The migration adds `tenant_clinical_kms_config` and `tenant_clinical_kms_key_versions` with forced tenant RLS, tenant/actor foreign keys, one configured active key version, immutable envelope/identity fields, and guarded SECURITY DEFINER functions for configuration and version activation. Before table creation, it idempotently adds the exact `users(user_id, tenant_id)` unique target required by the composite actor foreign keys. The existing broad tenant-profile update grant is otherwise retained, but a database trigger rejects runtime changes to `tenants.encryption_key_ref`; only the guarded function can set that reference.
- KMS provisioning takes a tenant-row update lock. New clinical writes take a conflicting share lock before selecting the active key. Once a tenant has any KMS-wrapped key-version rows, a missing wrapped key or missing active KMS version fails closed; environment-key fallback is disabled for that tenant. Finalized PCRs remain unchanged and protected by the existing database trigger.
- The Clinical Keys maintenance batch is reduced to default 5 / maximum 10 records for KMS-backed rotation to bound remote KMS calls per request. It remains one tenant-scoped atomic transaction, uses `SKIP LOCKED`, preserves clinical revision/author/timestamps and writes metadata-only audit events.
- KMS adapter currently supports static server-side AWS credentials, including required `AWS_SESSION_TOKEN` for temporary `ASIA...` access keys. Workload identity, STS role assumption/federated credential chains, escrow, KMS key replacement after provisioning and automated disaster recovery are not implemented. No real AWS account smoke test is claimed; local KMS tests use mocked AWS responses.
- This is a database-changing candidate: manifest must declare `requires_database:true`. No production migration or DDL has been executed by preparing this ZIP. The owner must separately approve the exact migration only after hosted candidate Postgres 16 + PostGIS tests, all web tests and production build pass. Candidate preflight is not source publication or post-publication CI.

## 0.4 EMS-0051 local verification and outstanding checks

Observed in the local package workspace:
- The first hosted EMS-0051 candidate preflight stopped before database migration. It exposed two package defects: an unescaped JavaScript template-literal delimiter in the SQL comment inside `backend/scripts/upgrade_pcr_kms.js`, and a stale `project-map.json` reference to the absent `web/src/__tests__/pcr-clinical-console.test.jsx`. Both were corrected in the first retry.
- The second hosted retry ran the full disposable PostgreSQL 16 + PostGIS backend suite: **159 of 160 tests passed**. Its sole failure was the KMS integration test, where the two protected SQL functions used `COALESCE(u.extra_roles, ARRAY[]::TEXT[])` although the existing column is the PostgreSQL `user_role[]` enum type. This was a type mismatch, not an authorization failure. The new retry casts both the empty array and `'it_admin'` literal to `user_role`, preserving the same active tenant IT-admin check. The KMS contract test now asserts both protected functions use the enum-compatible predicate and rejects a text-array fallback.
- The second retry's project-map integrity test passed. Its migration completed against the disposable PostGIS schema and all other backend tests passed. No production DDL was executed; candidate preflight stopped before the separate approval gate.
- The third EMS-0051 candidate fixes the sole second-run failure in both protected SQL functions: the authorization predicate now compares `'it_admin'::user_role` against `COALESCE(u.extra_roles, ARRAY[]::user_role[])`. The active-user, active-tenant and tenant-bound IT-admin conditions are unchanged. The contract test now guards both enum-typed predicates against a future text[] regression.
- The exact third-candidate local checks passed: `node --check scripts/upgrade_pcr_kms.js`, `node --check tests/pcr-kms-contract.test.js`, and the targeted AWS/KMS + AES compatibility/contract suite (18/18). This does not replace the full hosted disposable-PostGIS suite.
- The complete hosted backend/PostGIS suite, web suite and production build must be rerun against this exact candidate before any DDL approval.

- `node --check` passed for all changed backend JavaScript modules and integration tests in the previous retry; the current migration and contract-test changes also pass syntax checks.
- The targeted AWS/KMS and crypto unit/contract suite passed 18 tests on this exact candidate.
- AWS/KMS tests cover ARN parsing, SigV4, temporary-session token handling, customer-managed symmetric-key validation and mocked Encrypt/Decrypt/GenerateDataKey calls. Crypto tests cover AES-GCM round trip, nonce uniqueness, tenant/PCR associated-data binding, tamper detection, key-version compatibility and fail-closed configuration.
- React JSX parse checks passed for `web/src/App.jsx`, the Clinical Keys console and its component test.
- The EMS-0051 candidate includes disposable PostGIS integration cases for forced RLS, the composite actor/tenant foreign-key prerequisite, direct tenant-column grant denial, key ARN uniqueness, cross-tenant binding, active-IT-admin enforcement, inactive tenant denial, no key-reference replacement after provisioning, the provisioning/write race, legacy recovery and missing-envelope fail-closed behaviour. These integration tests have **not** run locally because this workspace has no PostgreSQL/PostGIS/Docker runtime.
- Full backend integration suite, full web test suite, production build, AWS account smoke test, Vercel Production deployment, live `/api/version` and owner/browser acceptance remain unverified until the hosted workflow and later production observations.

## 0.5 Product and clinical safety boundary

- EMS is a developing operations/clinical platform, not approved for real patient or staff information. Use invented/demo data only. Do not configure production patient data or claim live clinical readiness because a migration or CI succeeds.
- EMS-0048 persists only encrypted patient demographics and structured assessment/history on the existing PCR. Existing vitals, procedures, medications, disposition and narrative remain separate storage resources and are not encrypted by that foundation or EMS-0051.
- EMS-0050 adds the environment-backed versioned provider and bounded rotation. EMS-0051 adds an AWS KMS envelope adapter and tenant key-version records; it does not provide a complete enterprise key-management operation, escrow or tested recovery.
- Signatures/private object storage, NEMSIS certification/schema-validated submission, billing, and broader clinical-resource encryption remain separate feature/workflow gates.
- Finalized PCR immutability is non-negotiable. Do not modify finalized rows or weaken the existing database trigger to simplify key rotation. Keep every old key needed by finalized rows, backups, exports, replicas or recovery copies.
- `retirementSafe` is only a count of live database row references; it does not establish backup/replica/export/disaster-recovery safety.

## 0.6 Architecture and release invariants

- PostgreSQL is authoritative for operational/clinical state. Tenant identity comes only from the authenticated session and transaction-local tenant context; new tenant-owned tables require forced RLS, least-privilege runtime grants, idempotent migration and restricted-role cross-tenant tests.
- Preserve MFA, session revocation, server role checks, hash-chained audit integrity, append-only incident history, mutual-aid grants/redaction and finalized-PCR rules. Frontend navigation is not an authorization boundary.
- Never put patient values, credentials, KMS key material, bearer tokens, database dumps or confidential agency data in Git, ZIPs, logs, screenshots, tests or metadata. Secrets belong only in the approved hosting secret manager.
- Root `version.json` is the sole application-version authority. `.ems-project.json` is the Protocol v3 registry; every manifest uses `project_registry.mode: merge_current`.
- Never add `.github/workflows/` to an ordinary update ZIP. Normal releases use one `EMS-####-lowercase-slug.zip` directly inside `uploads/`; do not use the legacy root `ems-update.zip` or manual dispatch for a normal upload.
- Candidate preflight, source publication, post-publication EMS CI, Vercel Production, live `/api/version` and owner/browser acceptance are different observed states. Record each accurately.

## 1. Source ownership and current map

- `AGENTS.md` owns permanent AI engineering rules.
- `PROJECT_MAP.md` and `project-map.json` own human/machine source navigation.
- `docs/README.md` is the documentation index; `docs/architecture/INVARIANTS.md` owns durable architecture and safety rules.
- `docs/architecture/SOURCE_INVENTORY.md` is a detailed wiring snapshot with explicit historical baselines; EMS-0031 remains an immutable historical generated audit, not a current repository scan.
- `backend/backend_version.js` validates root `version.json`; `backend/server.js` serves `/version` and `/health` from that shared source.
- `backend/backend_pcr_crypto.js`, `backend/backend_pcr_key_provider.js`, `backend/backend_pcr_key_rotation.js`, `backend/backend_aws_kms.js`, `backend/backend_routes_pcr_detail.js` and `backend/scripts/upgrade_pcr_kms.js` own the current clinical key architecture.
- `web/src/consoles/pcr_key_management_console.jsx` is tenant IT-admin-only navigation; the API and database enforce authorization independently.

## 2. Next priorities after EMS-0051

1. **KMS operational readiness:** workload identity/federated credentials, controlled secret/IAM provisioning, independent key-custody design, envelope recovery and verified backup/restore/disaster-recovery drills. Do not retire or remove old keys until all data/backup copies and finalized PCR dependencies are accounted for.
2. **Clinical resource protection:** separately design encryption and tenant-safe retention for existing vitals, procedures, medications, disposition and narrative. Do not bundle these into KMS plumbing without a new data-model and migration review.
3. **Signatures and attachments:** private object storage, signer authentication, integrity verification, retention and audit.
4. **NEMSIS:** version-pinned schema validation, code mapping, export and submission/error recovery; never describe the existing demonstration mapping as certified submission.
5. **R18 staffing/driver eligibility and R17 light-mode acceptance** remain independent operational releases. Do not bundle them into clinical key changes.

Every release should remain one isolated, fully tested unit. Update this HANDOFF, both project maps, documentation and release evidence whenever code paths or operating state change.
