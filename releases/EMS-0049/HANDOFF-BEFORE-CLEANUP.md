<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0048","release_sequence":48,"revision":48} -->
# EMS Handoff — Current Project State

This is the operating source of truth for the next agent. Follow `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, and the current competitive roadmap before changing source. The previous root HANDOFF is preserved by Protocol v3 at `releases/EMS-0048/HANDOFF-BEFORE-CLEANUP.md` when this candidate is applied.

## 0.1 Mandatory source verification

Before every task or release:

1. Resolve the full 40-character `main` SHA. Prefer `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main` or a full Git fetch. If Git transport is unavailable, use a cache-busted `https://github.com/n0nam3-bot/EMS/commit/main.patch?cachebust=<unique>` and verify the first `From <SHA>` line, subject, date, and parent. Never infer the head from a cached branch page or an upload commit.
2. Read the complete SHA-pinned `HANDOFF.md`, `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, `docs/architecture/SOURCE_INVENTORY.md`, `version.json`, `.ems-project.json`, the latest deployment receipt, latest release audit, and `.github/workflows/update-and-setup.yml`.
3. Follow the roadmap, audits, and inventories referenced by those documents. Compare the latest changelog with the immutable `git log -1`; read later commit diffs before preparing a package.
4. Reconcile HEAD, version, project registry, receipt, and post-publication CI. Candidate preflight, post-publication EMS CI, Vercel Production source commit, and live `/api/version` are separate evidence. If they disagree, stop and reconcile against immutable source files.
5. Before any deletion, rename, move, or path change, inspect the live Protocol v3 workflow and prove the archive manifest and exact file membership match it.

## 0.2 Applied operating state — EMS-0047

- Verified immutable `main` apply commit: `a6ecc2b2beae42e29082858c32c873ff1f42db65`, subject `Apply EMS-0047 (validated EMS update)`, parent `dfa60cc73610ff879b08c8470b40565781004737`.
- `version.json` and `.ems-project.json` agree: **EMS-0047**, sequence 47, HANDOFF revision 47, backend build marker 20; registry state is `applied`.
- EMS-0047 archive: `EMS-0047-mobile-roster-accessibility.zip`; SHA-256 `743ee75794badf679644949fd53c2b1b80145367a5e28611fd17cdb77a31db7d`; receipt `releases/EMS-0047/deployment-receipt.json`; `requires_database:false`; registry mode `merge_current`.
- The EMS-0047 receipt reports successful candidate backend/PostgreSQL 16 + PostGIS tests, all web tests, and production web build. That is candidate preflight evidence, not proof of post-publication EMS CI, Vercel deployment, live API version, or owner phone acceptance.
- The old root HANDOFF narrative was stale (it described EMS-0046 as current and EMS-0047 as pending) and retained an overlapping-edit block. This release intentionally replaces that stale operating snapshot using Protocol v3 `clean-replace-with-backup`; the updater must preserve the exact pre-cleanup root file at `releases/EMS-0048/HANDOFF-BEFORE-CLEANUP.md`.

## 0.3 EMS-0048 candidate — Secure ePCR Clinical Record Foundation

- Target: **EMS-0048**, sequence 48, previous sequence 47, HANDOFF revision 48 (base revision 47); backend build remains 20.
- Immutable source base / provenance: `a6ecc2b2beae42e29082858c32c873ff1f42db65`.
- Scope: attach encrypted patient demographics and structured assessment/history to existing PCR records; add tenant-scoped persistence, revision-checked saves, server read-back confirmation, metadata-only revision events, finalized-PCR protection, and a clinical crew-facing UI with an invented read-only demo view.
- Existing `chartAccess("edit")`, authenticated user/tenant context, `withTenant`, forced tenant RLS, composite parent/tenant foreign keys, restricted runtime grants, and the database's existing finalized-PCR trigger are preserved. No QA/QI access or application permission is widened.
- Payload encryption uses AES-256-GCM, random nonces, tenant-derived HKDF keys, tenant/PCR associated data, and versioned master-key environment values. The service is disabled unless the explicit feature flag and valid active key are configured. Keys never belong in the repo or archive.
- The revision event table stores hashes and metadata only; it is not an encrypted historical snapshot or restore facility. This increment does not deliver managed per-tenant KMS, key escrow/recovery, or an automated re-encryption job. Those remain go-live blockers.
- The candidate changes the ePCR detail routes and migration runner, adds an idempotent upgrade defined in JavaScript (Protocol v3 prohibits `.sql` package members), adds crypto/schema/isolation tests, and integrates the new console into clinical-level navigation.
- **Manifest requirement: `requires_database:true`.** On upload, Protocol v3 must run the disposable Postgres 16 + PostGIS backend suite, all web tests, and the production web build before reaching the explicit production-DDL approval gate. With approval false, no production DDL, account reset, source publication, or version advance may occur. Do not turn on `approve_database_migration` without separate explicit owner approval after reviewing the candidate evidence.
- The feature is not approved for live patient information. Demo values are invented and read-only. Do not configure the feature flag or use PHI merely because tests pass. A privacy/security/clinical/regulatory review, managed key lifecycle, backup/restore procedure, operational acceptance, and separate go-live decision are required.
- First hosted candidate preflight reached the PostgreSQL 16 + PostGIS backend integration suite and stopped at 145/146 passing tests. The sole failure was `backend/tests/zz-pcr-clinical-isolation.test.js`: its cross-tenant insert attempt ran after the legitimate tenant-A detail row had already occupied the globally unique `pcr_id` primary key, so PostgreSQL correctly raised `pcr_clinical_details_pkey` before the composite parent/tenant foreign key could be exercised. The retry moves this negative insert before the legitimate row creation, directly testing `pcr_clinical_details_parent_fk`; this is a test-order correction, not a weakening or change to authorization/schema behavior.
- The same run logged `permission denied for table audit_log` during the negative-path assertion that chart access must fail closed when an audit entry cannot be written; that test passed. It was diagnostic output, not the failing assertion. The workflow stopped after backend tests failed, so the complete web suite and production web build did not run in that attempt.
- The corrected candidate requires a fresh hosted Protocol v3 preflight: disposable Postgres 16 + PostGIS backend suite, complete web suite, and production web build. Local checks (syntax, static ordering/contract checks, crypto unit tests, archive/manifest hashes, and ZIP integrity) do not substitute for that preflight.

## 1. Product priorities and open work

- The competitive capability target and staged acceptance model live in `docs/product/COMPETITIVE_CAPABILITY_ROADMAP.md`. Build complete, dependable workflows—not isolated screen count—and keep sensitive capabilities isolated behind explicit security, clinical, and operational acceptance gates.
- ePCR follow-on work: managed per-tenant KMS/key lifecycle and tested rotation; governed history/retention or encrypted snapshots; signer identity and private object storage; complete clinical content validation; and NEMSIS schema/XSD/Schematron validation and submission. The current NEMSIS-style export is not certified or schema-validated.
- Existing vitals, procedures, medications, disposition, and narrative paths are separate resources. EMS-0048 does not encrypt or change the storage model for all existing clinical resources, does not add signatures, and does not complete the end-to-end ePCR.
- R18: employee `can_drive` is a qualification, distinct from the current Driver/Non-driver seat and OPS-managed unit/vehicle assignment. The Team collapsed roster's compact employee eligibility indicator and owner phone acceptance remain open. Keep Team read-only for assignments; OPS remains assignment authority.
- R17: light/dark theme acceptance remains open across Team, OPS, Schedule, date/time pickers, selected states, map key and dialogs on real devices.
- Documentation debt remains: `PROJECT_MAP.md` current-state notes, `docs/README.md`, and `docs/architecture/SOURCE_INVENTORY.md` carry stale historical release labels (EMS-0035/0033/0034 respectively). The EMS-0031 reference audit is a historical snapshot, not a current source inventory. Reconcile these in a separate documentation-only release.
- Verify post-publication EMS CI on the exact apply commit, Vercel Production source commit, live `/api/version`, and owner mobile acceptance independently after each release.
- Next ePCR steps should not bundle signatures, NEMSIS certification, billing, role/permission redesign, or unrelated R17/R18 changes into the same migration.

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
- The `backend/server.js` mounts `backend_routes_pcr.js` and `backend_routes_pcr_detail.js`; the latter owns PCR procedures, medications, disposition, and the EMS-0048 encrypted clinical-details endpoints.
- `backend/migrate.js` is both an operational migration entrypoint and a backend-test dependency. `backend/scripts/run_upgrade.js` is the explicit existing-database upgrade entrypoint. Both must run the same idempotent upgrades in valid order.
- Backend integration tests require a disposable PostgreSQL 16 + PostGIS database and may drop/recreate `public`. Never aim them at production, staging-with-data, or another valuable database.
- `backend/scripts/dev_token.js` remains a local-only development/testing JWT utility. Never run it in production or commit private keys.
- Compatibility route aliases are retained pending a separate manual dynamic/runtime-reference audit and checksum-verified deletion release. Do not remove them as incidental cleanup.
- The existing EMS-0031 static reference audit is historical and does not trace every computed/runtime reference, generated path, framework convention, remote integration or browser behavior.
