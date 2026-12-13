<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0050","release_sequence":50,"revision":50} -->
# EMS Handoff — Current Project State
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0050 (overlap 1)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
This is the operating source of truth for the next agent. Follow `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, and the current competitive roadmap before changing source. The EMS-0048 pre-cleanup root HANDOFF is preserved at `releases/EMS-0048/HANDOFF-BEFORE-CLEANUP.md`. This revision corrects the stale post-EMS-0048 operating snapshot.

INCOMING RELEASE VERSION EMS-0050 (preserved)
This is the operating source of truth for the next agent. Follow `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, and `docs/product/COMPETITIVE_CAPABILITY_ROADMAP.md` before changing source. The EMS-0048 pre-cleanup root HANDOFF is preserved at `releases/EMS-0048/HANDOFF-BEFORE-CLEANUP.md`.

COMMON BASE VERSION (for comparison)
This is the operating source of truth for the next agent. Follow `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, and the current competitive roadmap before changing source. The EMS-0048 pre-cleanup root HANDOFF is preserved at `releases/EMS-0048/HANDOFF-BEFORE-CLEANUP.md`. This revision corrects the stale post-EMS-0048 operating snapshot.
</pre>
</details>
## 0.1 Mandatory source verification

Before every task or release:

1. Resolve the full 40-character `main` SHA. Prefer `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main` or a full Git fetch. If Git transport is unavailable, use a cache-busted `https://github.com/n0nam3-bot/EMS/commit/main.patch?cachebust=<unique>` and verify the first `From <SHA>` line, subject, date, and parent. Never infer the head from a cached branch page or an upload commit.
2. Read the complete SHA-pinned `HANDOFF.md`, `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, `docs/architecture/SOURCE_INVENTORY.md`, `version.json`, `.ems-project.json`, the latest deployment receipt, latest release audit, and `.github/workflows/update-and-setup.yml`.
3. Follow the roadmap, audits, and inventories referenced by those documents. Compare the latest changelog with the immutable `git log -1`; read later commit diffs before preparing a package.
4. Reconcile HEAD, version, project registry, receipt, and post-publication CI. Candidate preflight, post-publication EMS CI, Vercel Production source commit, and live `/api/version` are separate evidence. If they disagree, stop and reconcile against immutable source files.
5. Before any deletion, rename, move, or path change, inspect the live Protocol v3 workflow and prove the archive manifest and exact file membership match it.
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0050 (overlap 2)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
## 0.2 Applied operating state — EMS-0048

- Verified immutable `main` apply commit: `09fd14c7ff8ea545c9fe8d6de7fa1da3b1f806bc`, subject `Apply EMS-0048 (validated EMS update)`, parent `bebcb154d9a55428ec418e88442216fae21c696f`.
- `version.json` and `.ems-project.json` agree: **EMS-0048**, sequence 48, HANDOFF revision 48, backend build marker 20; registry state is `applied`.
- EMS-0048 archive: `EMS-0048-secure-epcr-clinical-record.zip`; SHA-256 `d05447aa158a27ef5addbec72a0f221b9e056d85988fe5f95f3cae69541eb0cc`; receipt `releases/EMS-0048/deployment-receipt.json`; `requires_database:true`; production database upgrade recorded `completed`; registry mode `merge_current`.
- Candidate preflight passed the complete backend/PostgreSQL 16 + PostGIS suite, all web tests and production web build. The initial candidate attempt had one test-order defect (145/146); the corrected archive moved the cross-tenant negative insert before the legitimate row so the composite tenant/PCR foreign key was actually exercised. The final candidate receipt records the successful preflight.
- Post-publication **EMS CI #139 succeeded** on this exact apply commit (`09fd14c`), completing backend/PostgreSQL 16 + PostGIS tests and web tests/production build. Run: `https://github.com/n0nam3-bot/EMS/actions/runs/49028005386` (2m 13s; completed 2026-12-12 21:23 UTC).
- The release workflow&#x27;s production-DDL approval was supplied on the successful retry; the registry records `database_upgrade: completed`. No account reset was part of this release.
- Vercel Production source-commit alignment and live `/api/version` remain independently unverified in this review. Owner phone/browser acceptance is also not recorded. Do not describe those gates as passed.

## 0.3 EMS-0048 feature scope and limits

- EMS-0048 attaches encrypted patient demographics and structured assessment/history to existing PCR records. It adds tenant-scoped persistence, revision-checked saves, server read-back confirmation, metadata-only revision events, finalized-PCR protection and a clinical crew-facing console with invented read-only demo data.
- Access continues through the existing `chartAccess(&quot;edit&quot;)`, authenticated user/tenant context, `withTenant`, forced tenant RLS, composite parent/tenant foreign keys, restricted runtime grants and finalized-PCR database trigger. It does not broaden QA/QI access or application permissions.
- Payload encryption uses AES-256-GCM, fresh nonces, tenant-derived HKDF keys, tenant/PCR associated data and versioned application master-key environment values. The feature remains disabled unless its explicit feature flag and valid active key are configured.
- This is an environment-managed, versioned master-key foundation—not managed per-tenant KMS. `tenants.encryption_key_ref` is not consumed; automated re-encryption/rotation, escrow and recovery are not implemented. Losing a key can make affected ciphertext irrecoverable.
- The metadata event trail is not an encrypted snapshot or restore facility. Existing vitals, procedures, medications, disposition and narrative remain separate resources and are not encrypted by EMS-0048. Signatures/private object storage and certified/schema-validated NEMSIS submission are not included.
- EMS is not approved for real patient information. Do not enable the feature for live use or configure real clinical data merely because CI passes. Privacy/security/clinical/regulatory review, managed key lifecycle, backup/restore, operational acceptance and a separate go-live decision remain required.

INCOMING RELEASE VERSION EMS-0050 (preserved)
## 0.2 Verified source baseline for EMS-0050

- EMS-0049 is the current applied baseline for this delta. Its immutable `main` apply commit is `98b2c515ba2c8f57c669fe3db09d4ce6a686eaf0`, subject `Apply EMS-0049 (validated EMS update)`, parent `3a1d92ba1dbdd5b72a51460f6b4bcda5faf2e503`.
- The version and registry record **EMS-0049**, sequence 49, HANDOFF revision 49, backend build 20; `source_apply_state` is `applied`, and EMS-0049 declared `requires_database:false`.
- EMS-0049 archive SHA-256: `c306db9cb45ca53b79c7decbcaf948459427547834611b8606844303ac8cc80d`. Its receipt is `releases/EMS-0049/deployment-receipt.json`; candidate preflight run `49035226644` passed backend/PostgreSQL 16 + PostGIS tests, all web tests and the production web build. The receipt records no database upgrade.
- Post-publication EMS CI on the exact EMS-0049 apply commit, Vercel Production source alignment and live `/api/version` were not independently confirmed in this review. Owner phone/browser acceptance is also not recorded. Do not treat candidate preflight as those separate gates.
- EMS-0049 reconciled the operating HANDOFF and published updated project/docs navigation. This EMS-0050 delta further aligns the Project Map and inventory with the feature files it introduces.
- At corrected-retry preparation, `main` is upload-only commit `7e9bb9aaec6c81e63c69eae7f697db3fa03664e8` (subject `Add files via upload`), whose parent is the EMS-0049 apply commit above. It changes only the failed `uploads/EMS-0050-tenant-clinical-key-rotation.zip`; application source and registry remain at EMS-0049. The manifest keeps the exact EMS-0049 parent as `base_commit`, which remains an ancestor of the upload/deletion/replacement commits.

## 0.3 EMS-0050 key-provider and rotation scope

- EMS-0050 extends the EMS-0048 encrypted PCR clinical-details resource with a versioned provider boundary, bounded tenant-scoped batch rotation, status reporting, metadata-only hash-chained audit entries, and a tenant IT-admin-only Clinical Keys screen.
- `backend/backend_pcr_key_provider.js` implements the environment-backed keyring provider. The supported version range is 1–99 using `EMS_PCR_ENCRYPTION_KEY_V&lt;n&gt;` and `EMS_PCR_ENCRYPTION_ACTIVE_VERSION`. Status exposes version numbers only; no key bytes or key material are returned to the browser. `backend/backend_pcr_crypto.js` preserves the EMS-0048 AES-256-GCM/HKDF/AAD ciphertext contract so older versioned ciphertext remains decryptable.
- This is a provider boundary and versioned environment keyring, **not** a cloud KMS/HSM integration. `tenants.encryption_key_ref` remains unused. Cloud KMS integration, escrow, automated secret provisioning, tested backup/restore and disaster recovery remain open. Never claim EMS-0050 supplies these services.
- `GET /api/pcr/clinical-encryption/rotation-status` and `POST /api/pcr/clinical-encryption/rotate` are protected by server-side `requireRole(&quot;it_admin&quot;)`. The tenant is derived only from the authenticated session and all reads/writes run through `withTenant` and existing tenant RLS. The UI is navigation-visible only to a tenant IT admin; frontend visibility is not authorization.
- Each rotation request is one atomic batch, default 25 and maximum 50. It locks eligible rows with `FOR UPDATE SKIP LOCKED`, decrypts using the stored `key_version`, re-encrypts using the active key and fresh nonce, updates only ciphertext/key version, and records key-version/revision metadata in `audit_log`. It does not change clinical revision, author, clinical timestamps, or clinical-detail event history. An error rolls back the full batch; repeating a successful batch does not reprocess already-current rows.
- Finalized PCRs are never re-encrypted. The existing database trigger blocks any update to finalized clinical-details rows. Status counts finalized old-key records separately, includes them in pending/retirement calculations, and refuses to report retirement safe while any stored clinical-details row refers to an older key. This preserves finalized-chart immutability.
- If an older referenced key is missing, status reports its version and rotation fails closed. Restore the exact original key through the approved server secret manager; never create a replacement secret under an old version. Keep older keys configured until there are no remaining row references. `retirementSafe` covers database records only; it does not prove backups, exports, replicas or recovery copies have been re-encrypted.
- EMS-0050 reuses the existing `pcr_clinical_details`, forced RLS, runtime grants and audit log. It adds **no database migration or production DDL**. The package must declare `requires_database:false`.
- EMS remains **not approved for real patient information or live clinical use**. Key-provider/rotation CI is not KMS, escrow, independent recovery testing, complete clinical-resource encryption, privacy/regulatory review, clinical acceptance, or a go-live decision.

## 0.4 EMS-0050 candidate preflight correction

- The first EMS-0050 candidate preflight stopped in `backend/tests/api-client.test.js` at the test `GET /version exposes the shared EMS release without authentication or tenant data`. The suite reported 147/148 passing; the only failing assertion compared the health endpoint build marker with the root `version.json` `backend_build` marker (`20 !== 21`).
- Root `version.json` correctly advances the backend build to 21 for EMS-0050. The failure was that `backend/server.js` still hardcoded `/health` as `build: 20`, while `/version` already read the validated `backend/backend_version.js` authority.
- The corrected source imports `EMS_VERSION` from `backend/backend_version.js` and sets `/health` `build` from `EMS_VERSION.backendBuild`. `/health` and `/version` now share the same validated root `version.json` marker; no second backend-build literal is maintained. The existing PostGIS-backed API-client integration test is the regression check for this behavior.
- The same failed run passed the new key-rotation integration test, including tenant scoping, bounded batches, and the rule that finalized PCRs are never modified. The encryption/key-provider tests also passed. The full backend suite must be rerun after this correction, followed by all web tests and the production build; no hosted pass is claimed yet.
- EMS-0050 remains sequence 50 and is still a no-DDL release (`requires_database:false`). No production database changes or source publication occurred during the failed candidate attempt. Keep the failed archive out of the inbox before uploading the corrected same-name archive.

COMMON BASE VERSION (for comparison)
## 0.2 Applied operating state — EMS-0048
- Verified immutable `main` apply commit: `09fd14c7ff8ea545c9fe8d6de7fa1da3b1f806bc`, subject `Apply EMS-0048 (validated EMS update)`, parent `bebcb154d9a55428ec418e88442216fae21c696f`.
- `version.json` and `.ems-project.json` agree: **EMS-0048**, sequence 48, HANDOFF revision 48, backend build marker 20; registry state is `applied`.
- EMS-0048 archive: `EMS-0048-secure-epcr-clinical-record.zip`; SHA-256 `d05447aa158a27ef5addbec72a0f221b9e056d85988fe5f95f3cae69541eb0cc`; receipt `releases/EMS-0048/deployment-receipt.json`; `requires_database:true`; production database upgrade recorded `completed`; registry mode `merge_current`.
- Candidate preflight passed the complete backend/PostgreSQL 16 + PostGIS suite, all web tests and production web build. The initial candidate attempt had one test-order defect (145/146); the corrected archive moved the cross-tenant negative insert before the legitimate row so the composite tenant/PCR foreign key was actually exercised. The final candidate receipt records the successful preflight.
- Post-publication **EMS CI #139 succeeded** on this exact apply commit (`09fd14c`), completing backend/PostgreSQL 16 + PostGIS tests and web tests/production build. Run: `https://github.com/n0nam3-bot/EMS/actions/runs/49028005386` (2m 13s; completed 2026-12-12 21:23 UTC).
- The release workflow&#x27;s production-DDL approval was supplied on the successful retry; the registry records `database_upgrade: completed`. No account reset was part of this release.
- Vercel Production source-commit alignment and live `/api/version` remain independently unverified in this review. Owner phone/browser acceptance is also not recorded. Do not describe those gates as passed.
## 0.3 EMS-0048 feature scope and limits
- EMS-0048 attaches encrypted patient demographics and structured assessment/history to existing PCR records. It adds tenant-scoped persistence, revision-checked saves, server read-back confirmation, metadata-only revision events, finalized-PCR protection and a clinical crew-facing console with invented read-only demo data.
- Access continues through the existing `chartAccess(&quot;edit&quot;)`, authenticated user/tenant context, `withTenant`, forced tenant RLS, composite parent/tenant foreign keys, restricted runtime grants and finalized-PCR database trigger. It does not broaden QA/QI access or application permissions.
- Payload encryption uses AES-256-GCM, fresh nonces, tenant-derived HKDF keys, tenant/PCR associated data and versioned application master-key environment values. The feature remains disabled unless its explicit feature flag and valid active key are configured.
- This is an environment-managed, versioned master-key foundation—not managed per-tenant KMS. `tenants.encryption_key_ref` is not consumed; automated re-encryption/rotation, escrow and recovery are not implemented. Losing a key can make affected ciphertext irrecoverable.
- The metadata event trail is not an encrypted snapshot or restore facility. Existing vitals, procedures, medications, disposition and narrative remain separate resources and are not encrypted by EMS-0048. Signatures/private object storage and certified/schema-validated NEMSIS submission are not included.
- EMS is not approved for real patient information. Do not enable the feature for live use or configure real clinical data merely because CI passes. Privacy/security/clinical/regulatory review, managed key lifecycle, backup/restore, operational acceptance and a separate go-live decision remain required.
</pre>
</details>
## 1. Product priorities and open work

- The competitive capability target and staged acceptance model live in `docs/product/COMPETITIVE_CAPABILITY_ROADMAP.md`. Build connected, dependable workflows—not isolated screen count—and keep sensitive capabilities behind explicit security, clinical and operational acceptance gates.
- EMS-0050's scope is the existing encrypted clinical-details payload only. It establishes a replaceable key-provider boundary and safe rotation of eligible non-finalized rows; it does not implement cloud KMS or modify the clinical chart's authorization rules.
- Next ePCR priorities: a reviewed cloud KMS/HSM adapter using tenant key references, tested key recovery and backup/restore, and a governed path for finalized ciphertext retention; separately plan encryption for existing vitals, procedures, medications, disposition and narrative resources. Do not combine these distinct data migrations with routine key rotation.
- Subsequent ePCR work remains: signer identity and private object storage, complete clinical content validation, and NEMSIS schema/XSD/Schematron validation and submission. The current NEMSIS-style export is not certified or schema-validated.
- R18: employee `can_drive` is a qualification, distinct from the current Driver/Non-driver seat and OPS-managed unit/vehicle assignment. The Team collapsed roster's compact employee eligibility indicator and owner phone acceptance remain open. Keep Team read-only for assignments; OPS remains assignment authority.
- R17: light/dark theme acceptance remains open across Team, OPS, Schedule, date/time pickers, selected states, map key and dialogs on real devices.
- EMS-0031 remains an immutable historical static reference audit, not a current whole-repository source scan. `docs/architecture/SOURCE_INVENTORY.md` is the current navigational inventory; do not carry historical audit counts forward as current.
- Verify post-publication EMS CI on the exact apply commit, Vercel Production source commit, live `/api/version`, and owner mobile acceptance independently after each release.
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0050 (overlap 3)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
- Next ePCR steps should not bundle signatures, NEMSIS certification, billing, role/permission redesign, or unrelated R17/R18 changes into the same migration.

INCOMING RELEASE VERSION EMS-0050 (preserved)
- Keep signatures/object storage, NEMSIS certification, billing, role/permission redesign, R17/R18 changes and unrelated operations work isolated from ePCR key lifecycle changes.

COMMON BASE VERSION (for comparison)
- Next ePCR steps should not bundle signatures, NEMSIS certification, billing, role/permission redesign, or unrelated R17/R18 changes into the same migration.
</pre>
</details>
## 2. Protocol v3 release rules

- `uploads/` is the sole pending ZIP inbox. There must be exactly one direct `uploads/*.zip` candidate when the push trigger runs. Do not use the old root `ems-update.zip` convention, manual unzip workflow, or `uploads/processed`.
- Use `EMS-####-<lowercase-title-slug>.zip`, one schema-v3 `.ems-update-manifest.json` at ZIP root, and one `.ems-handoff-base.md` member. The archive contains exactly those two control files plus the exact files listed in `manifest.files`; no extra members or directories.
- Set `project_registry.mode` to `merge_current`; `.ems-project.json` is the exact merge signal, not a prepared replacement registry. `version.json` is the single application-version authority.
- Every release updates root `HANDOFF.md` and `.ems-project.json`. Match the previous release sequence and HANDOFF revision exactly. Ordinary file base hashes are derived by the updater from Git at `base_commit`; do not copy stale hashes into the manifest. HANDOFF's `base_sha256` must match the embedded marker member.
- The allowed HANDOFF strategies are `git-three-way` and `clean-replace-with-backup`. Use the latter only when the live document is stale/overlapped; its backup must be `releases/<release-id>/HANDOFF-BEFORE-CLEANUP.md` and the workflow itself captures the exact live prior file.
- No `.sql`, `.pem`, `.key`, `.env*`, `.github`, `node_modules`, or `dist` members. Put idempotent DDL in the established upgrade JavaScript module, not a prohibited raw SQL file.
- No repository commits, pushes, or direct edits outside the ZIP deliverable. The owner uploads the archive through GitHub's web UI. Normal upload triggers validation automatically; manual dispatch is only for an exact pending archive retry or an exceptional action explicitly documented by the workflow.
- DDL requires both manifest `requires_database:true` and the workflow's separate explicit `approve_database_migration=true` input. Keep company/platform account setup inputs false unless a dedicated approved bootstrap release requires them.

## 3. Architecture and safety invariants

- Keep one active application tree: `backend/` and `web/` are application roots; `releases/` stores manifests, receipts, audit evidence and narrowly justified backups; `uploads/` is the pending ZIP inbox.
- PostgreSQL remains authoritative for agency data. Preserve restricted runtime roles, tenant RLS, server-derived tenant/user context, MFA/session controls, audit integrity, immutable incident history, mutual-aid privacy, and finalized-PCR immutability.
- Never trust client-supplied tenant/user IDs as authorization context. Frontend visibility is not authorization. All protected agency-data access uses authenticated route middleware and `withTenant(req.user.tenantId)`.
- Do not change dispatch permissions, clinical access rules, authentication, account lifecycle, or tenant isolation under unrelated work. Permission changes require separate review.
- Preserve unit status transition rules, row locks, tenant-scoped transactions, crew-only-own-unit checks, override checks, reason validation, status history, incident events, and metadata-only realtime broadcasts.
- Preserve R18 assignment boundaries: `can_drive` is an employee-level qualification; current unit, seat and vehicle assignment is managed in OPS and displayed read-only in Team. Backend checks remain authoritative.
- Preserve Compliance PCR Review as a read-only, authenticated, tenant-scoped and audited workflow. Do not add approval/flagging writes or widen reviewer access under unrelated work.
- Use invented/demo data only. EMS is not approved for real patient or staff information.

## 4. Architecture and source map

- Stable composition roots remain `backend/server.js` and `web/src/main.jsx`. Preserve existing route registration and route-domain boundaries.
- The `backend/server.js` mounts `backend_routes_pcr.js` and `backend_routes_pcr_detail.js`; the latter owns PCR procedures, medications, disposition and the EMS-0048 encrypted clinical-details endpoints. `backend/backend_pcr_crypto.js` owns the AES-GCM/HKDF primitive; `backend/scripts/upgrade_pcr_clinical.js` owns its idempotent schema upgrade.
- The ePCR chart remains at `web/src/consoles/epcr_charting.jsx`; the EMS-0048 clinical-details workflow is `web/src/consoles/pcr_clinical_console.jsx` with adjacent CSS and tests. It uses existing PCR access; it is not a second chart.
- `backend/migrate.js` is both an operational migration entrypoint and a backend-test dependency. `backend/scripts/run_upgrade.js` is the explicit existing-database upgrade entrypoint. Both must run the same idempotent upgrades in valid order.
- Backend integration tests require a disposable PostgreSQL 16 + PostGIS database and may drop/recreate `public`. Never aim them at production, staging-with-data, or another valuable database.
- `backend/scripts/dev_token.js` remains a local-only development/testing JWT utility. Never run it in production or commit private keys.
- Compatibility route aliases are retained pending a separate manual dynamic/runtime-reference audit and checksum-verified deletion release. Do not remove them as incidental cleanup.
- The existing EMS-0031 static reference audit is historical and does not trace every computed/runtime reference, generated path, framework convention, remote integration or browser behavior.

## 5. EMS-0050 verification evidence and release gate

- Package provenance: EMS-0050 is based on immutable `main` commit `98b2c515ba2c8f57c669fe3db09d4ce6a686eaf0` (EMS-0049 apply). The release ZIP contains 19 repository payload files plus `.ems-update-manifest.json` and the full EMS-0049 `.ems-handoff-base.md`; manifest schema is 3, archive membership is exact, all payload SHA-256 values match, and the HANDOFF base member/file/metadata hashes agree.
- Passed local checks in the isolated build workspace: `node --check` for `backend/backend_pcr_key_provider.js`, `backend/backend_pcr_crypto.js`, `backend/backend_pcr_key_rotation.js`, `backend/backend_routes_pcr_detail.js`, `backend/backend_audit.js`, `backend/tests/pcr-clinical-key-rotation.test.js`, and `backend/tests/pcr-clinical-crypto.test.js`; `node --test source48/backend/tests/pcr-clinical-crypto.test.js` (7/7 passing); TypeScript 5.8.3 `transpileModule` JSX parsing for `web/src/App.jsx`, `web/src/consoles/pcr_key_management_console.jsx`, and `web/src/__tests__/pcr-key-management-console.test.jsx`; and a `git merge-file --stdout --diff3` simulation of the HANDOFF merge (zero conflict markers).
- Protocol v3 package checks passed: ZIP CRC/integrity, exactly 21 members (19 manifest payloads plus two control members), exact manifest/archive membership, every payload SHA-256, schema/version/release filename consistency, `merge_current` registry signal, previous sequence/revision 49, target sequence/revision 50, and `requires_database:false`.
- Not run locally: the complete backend integration suite against disposable PostgreSQL 16 + PostGIS, the complete web/Vitest suite, the production web build, and hosted Protocol v3 candidate preflight. The local workspace does not contain the disposable PostGIS service or the complete repository dependency installation. These checks must be observed in the hosted EMS-0050 candidate receipt; syntax/unit/package checks are not substitutes.
- EMS-0050 makes no schema change and requires no production DDL or database approval. Candidate preflight must still run the full backend/PostGIS tests, web tests and production build before publication.
- After publication, independently verify EMS CI on the exact EMS-0050 apply commit, Vercel Production source alignment, live `/api/version`, and owner phone/browser acceptance. Do not treat candidate preflight as post-publication or deployment evidence.
- No real patient/staff data or secrets were used. Continue to keep the feature disabled for live clinical use until managed KMS, recovery/backup verification, full clinical-resource protection, independent security/privacy review and operational go-live gates are completed.

<!-- EMS-HANDOFF-RECONCILIATION:START -->
### HANDOFF merge reconciliation (automatically maintained)

The updater preserved 3 overlapping edit block(s) for **EMS-0050**. Each collapsible block retains the current `main` wording, the incoming release wording, and the common base where available. Nothing was silently discarded. Review these blocks when next editing the affected section; do not remove either version without reconciling it.
<!-- EMS-HANDOFF-RECONCILIATION:END -->
