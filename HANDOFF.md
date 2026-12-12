<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0049","release_sequence":49,"revision":49} -->
# EMS Handoff — Current Project State

This is the operating source of truth for the next agent. Follow `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, and the current competitive roadmap before changing source. The EMS-0048 pre-cleanup root HANDOFF is preserved at `releases/EMS-0048/HANDOFF-BEFORE-CLEANUP.md`. This revision corrects the stale post-EMS-0048 operating snapshot.

## 0.1 Mandatory source verification

Before every task or release:

1. Resolve the full 40-character `main` SHA. Prefer `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main` or a full Git fetch. If Git transport is unavailable, use a cache-busted `https://github.com/n0nam3-bot/EMS/commit/main.patch?cachebust=<unique>` and verify the first `From <SHA>` line, subject, date, and parent. Never infer the head from a cached branch page or an upload commit.
2. Read the complete SHA-pinned `HANDOFF.md`, `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, `docs/architecture/SOURCE_INVENTORY.md`, `version.json`, `.ems-project.json`, the latest deployment receipt, latest release audit, and `.github/workflows/update-and-setup.yml`.
3. Follow the roadmap, audits, and inventories referenced by those documents. Compare the latest changelog with the immutable `git log -1`; read later commit diffs before preparing a package.
4. Reconcile HEAD, version, project registry, receipt, and post-publication CI. Candidate preflight, post-publication EMS CI, Vercel Production source commit, and live `/api/version` are separate evidence. If they disagree, stop and reconcile against immutable source files.
5. Before any deletion, rename, move, or path change, inspect the live Protocol v3 workflow and prove the archive manifest and exact file membership match it.

## 0.2 Applied operating state — EMS-0048

- Verified immutable `main` apply commit: `09fd14c7ff8ea545c9fe8d6de7fa1da3b1f806bc`, subject `Apply EMS-0048 (validated EMS update)`, parent `bebcb154d9a55428ec418e88442216fae21c696f`.
- `version.json` and `.ems-project.json` agree: **EMS-0048**, sequence 48, HANDOFF revision 48, backend build marker 20; registry state is `applied`.
- EMS-0048 archive: `EMS-0048-secure-epcr-clinical-record.zip`; SHA-256 `d05447aa158a27ef5addbec72a0f221b9e056d85988fe5f95f3cae69541eb0cc`; receipt `releases/EMS-0048/deployment-receipt.json`; `requires_database:true`; production database upgrade recorded `completed`; registry mode `merge_current`.
- Candidate preflight passed the complete backend/PostgreSQL 16 + PostGIS suite, all web tests and production web build. The initial candidate attempt had one test-order defect (145/146); the corrected archive moved the cross-tenant negative insert before the legitimate row so the composite tenant/PCR foreign key was actually exercised. The final candidate receipt records the successful preflight.
- Post-publication **EMS CI #139 succeeded** on this exact apply commit (`09fd14c`), completing backend/PostgreSQL 16 + PostGIS tests and web tests/production build. Run: `https://github.com/n0nam3-bot/EMS/actions/runs/49028005386` (2m 13s; completed 2026-12-12 21:23 UTC).
- The release workflow's production-DDL approval was supplied on the successful retry; the registry records `database_upgrade: completed`. No account reset was part of this release.
- Vercel Production source-commit alignment and live `/api/version` remain independently unverified in this review. Owner phone/browser acceptance is also not recorded. Do not describe those gates as passed.

## 0.3 EMS-0048 feature scope and limits

- EMS-0048 attaches encrypted patient demographics and structured assessment/history to existing PCR records. It adds tenant-scoped persistence, revision-checked saves, server read-back confirmation, metadata-only revision events, finalized-PCR protection and a clinical crew-facing console with invented read-only demo data.
- Access continues through the existing `chartAccess("edit")`, authenticated user/tenant context, `withTenant`, forced tenant RLS, composite parent/tenant foreign keys, restricted runtime grants and finalized-PCR database trigger. It does not broaden QA/QI access or application permissions.
- Payload encryption uses AES-256-GCM, fresh nonces, tenant-derived HKDF keys, tenant/PCR associated data and versioned application master-key environment values. The feature remains disabled unless its explicit feature flag and valid active key are configured.
- This is an environment-managed, versioned master-key foundation—not managed per-tenant KMS. `tenants.encryption_key_ref` is not consumed; automated re-encryption/rotation, escrow and recovery are not implemented. Losing a key can make affected ciphertext irrecoverable.
- The metadata event trail is not an encrypted snapshot or restore facility. Existing vitals, procedures, medications, disposition and narrative remain separate resources and are not encrypted by EMS-0048. Signatures/private object storage and certified/schema-validated NEMSIS submission are not included.
- EMS is not approved for real patient information. Do not enable the feature for live use or configure real clinical data merely because CI passes. Privacy/security/clinical/regulatory review, managed key lifecycle, backup/restore, operational acceptance and a separate go-live decision remain required.

## 1. Product priorities and open work

- The competitive capability target and staged acceptance model live in `docs/product/COMPETITIVE_CAPABILITY_ROADMAP.md`. Build connected, dependable workflows—not isolated screen count—and keep sensitive capabilities behind explicit security, clinical and operational acceptance gates.
- Next ePCR increment: managed tenant-key/KMS integration, recovery and tested data-key rotation. Keep the key-provider boundary and rotation mechanics isolated from signature/object-storage work, NEMSIS certification/submission, billing and clinical-rule changes.
- Subsequent ePCR work remains: governed encrypted history/retention, signer identity and private object storage, complete clinical content validation, and NEMSIS schema/XSD/Schematron validation and submission. The current NEMSIS-style export is not certified or schema-validated.
- EMS-0048 does not encrypt the existing vitals, procedures, medications, disposition and narrative resources; it does not add signatures and does not complete the end-to-end ePCR.
- R18: employee `can_drive` is a qualification, distinct from the current Driver/Non-driver seat and OPS-managed unit/vehicle assignment. The Team collapsed roster's compact employee eligibility indicator and owner phone acceptance remain open. Keep Team read-only for assignments; OPS remains assignment authority.
- R17: light/dark theme acceptance remains open across Team, OPS, Schedule, date/time pickers, selected states, map key and dialogs on real devices.
- EMS-0049 is a documentation-only reconciliation of `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/SOURCE_INVENTORY.md` and the EMS-0048 clinical-record specification. The EMS-0031 reference audit remains an immutable historical snapshot, not a current source inventory.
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
- The `backend/server.js` mounts `backend_routes_pcr.js` and `backend_routes_pcr_detail.js`; the latter owns PCR procedures, medications, disposition and the EMS-0048 encrypted clinical-details endpoints. `backend/backend_pcr_crypto.js` owns the AES-GCM/HKDF primitive; `backend/scripts/upgrade_pcr_clinical.js` owns its idempotent schema upgrade.
- The ePCR chart remains at `web/src/consoles/epcr_charting.jsx`; the EMS-0048 clinical-details workflow is `web/src/consoles/pcr_clinical_console.jsx` with adjacent CSS and tests. It uses existing PCR access; it is not a second chart.
- `backend/migrate.js` is both an operational migration entrypoint and a backend-test dependency. `backend/scripts/run_upgrade.js` is the explicit existing-database upgrade entrypoint. Both must run the same idempotent upgrades in valid order.
- Backend integration tests require a disposable PostgreSQL 16 + PostGIS database and may drop/recreate `public`. Never aim them at production, staging-with-data, or another valuable database.
- `backend/scripts/dev_token.js` remains a local-only development/testing JWT utility. Never run it in production or commit private keys.
- Compatibility route aliases are retained pending a separate manual dynamic/runtime-reference audit and checksum-verified deletion release. Do not remove them as incidental cleanup.
- The existing EMS-0031 static reference audit is historical and does not trace every computed/runtime reference, generated path, framework convention, remote integration or browser behavior.
