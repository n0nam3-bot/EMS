<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0015","release_sequence":15,"revision":15} -->
# EMS Handoff — Current Project State

> This is the concise operational snapshot for the next developer or AI chat. Read it, then follow the linked manuals for the task. Historical HANDOFF text is preserved by the updater at `releases/EMS-0015/HANDOFF-BEFORE-CLEANUP.md`; it is an archive, not a second current instruction set.

## 0.1 Verify public source and main HEAD

At every new task, verify the full current `main` SHA before editing. Use this fallback order and record which path actually succeeded:

1. `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main`.
2. GitHub commits API and immutable commit page/patch; cross-check the full 40-character SHA and parent.
3. Attempt a complete Git clone and inspect history.
4. If Git transport fails, retrieve a GitHub-generated source archive at the verified immutable SHA.
5. If archive retrieval also fails, use pinned raw files plus commit patch/API data. Read every target file completely and verify its identity against the immutable commit. Do not silently use a cached `main` file.

A failed clone or DNS request is not a reason to ask the owner for another repository ZIP, a plugin or local Git work. Do not claim a retrieval method succeeded when it failed.

## 1. Project identity and release state

| Item | Current record |
|---|---|
| Repository | <https://github.com/n0nam3-bot/EMS> — public, branch `main` |
| Live development site | <https://ems-delta-indol.vercel.app/> |
| Project map | [`PROJECT_MAP.md`](PROJECT_MAP.md) |
| AI rules | [`AGENTS.md`](AGENTS.md) |
| Documentation index | [`docs/README.md`](docs/README.md) |
| Technical deployment | [`DEPLOYMENT.md`](DEPLOYMENT.md) |
| Owner phone guide | [`docs/operations/OWNER_GUIDE.md`](docs/operations/OWNER_GUIDE.md) |
| Package source baseline | `20ec3d863582c4aece989d05956cc243f6929785` — EMS-0014 apply commit; verified by commit patch and post-publication CI evidence during EMS-0015 preparation. |
| Version at package baseline | `EMS-0014`, sequence 14, backend build marker 20. |
| Release target in this package | `EMS-0015`, sequence 15, backend build marker remains 20. |
| HANDOFF at package baseline | Revision 14. This package advances to revision 15 and replaces the accumulated current document with this concise snapshot. |
| Database | No schema migration/DDL is declared. |

The manifest's `base_commit` is a source snapshot, not a promise that it remains the latest `main` HEAD when the owner uploads. The installed workflow verifies that the base commit is an ancestor and derives each ordinary target-file hash from Git. If a target file changes after this baseline, the package must be rebuilt rather than forced through.

## 2. Evidence and deployment status

- **[verified/source]** EMS-0014 is recorded in root `version.json` and `.ems-project.json` as sequence 14.
- **[verified/receipt]** EMS-0014 permanent receipt records candidate backend/PostgreSQL/PostGIS tests, web tests and production build passed; no database upgrade was required.
- **[verified/CI]** EMS CI #73 passed on apply commit `20ec3d863582c4aece989d05956cc243f6929785`; backend/PostGIS and web/build jobs succeeded.
- **[owner]** The owner reported EMS-0014 as live.
- **[unverified]** The assistant did not independently confirm the current Vercel deployment or retrieve live `GET /api/version` during package preparation. Treat production/live status as unverified until that endpoint and the existing Release Manager deployment receipt are checked.
- **[package-prepared]** This HANDOFF accompanies the EMS-0015 package and records the evidence known before its upload. After upload, consult the generated EMS-0015 receipt and the Actions runs before changing its status; never infer success from extraction alone.

## 3. What EMS is

EMS is a shared multi-tenant dispatch and operations platform for ground ambulance agencies. Current UI destinations include Dispatch, OPS, Schedule, Field Unit, ePCR, QA/QI, Reports, Audit Trail, Compliance, Team and Platform. Their presence does not mean every workflow is complete, owner-accepted or safe for real operations. See [`docs/product/PRODUCT_OVERVIEW.md`](docs/product/PRODUCT_OVERVIEW.md) and [`docs/roadmap/ROADMAP.md`](docs/roadmap/ROADMAP.md).

## 4. Non-negotiable architecture and safety rules

- One active application source tree on `main`; no parallel runnable release folders.
- Root `version.json` is the only app-version authority. `backend/backend_version.js` validates it; `GET /api/version` feeds version displays and Release Manager checks.
- `.ems-project.json` is the Protocol v3 registry. Use `merge_current`; do not replace/delete live history.
- PostgreSQL is operational/clinical truth. Tenant isolation relies on restricted runtime role, RLS and server-side tenant context, never frontend filters.
- Preserve authentication/MFA, existing role boundaries, audit integrity, immutable incident history and mutual-aid privacy. The owner deferred dispatch-permission changes during development.
- New tenant-owned tables require RLS, least-privilege grants/revokes, idempotent upgrades and restricted-role integration tests.
- Routine packages declare no DDL. Any DDL requires an explicit schema-v3 declaration and separate owner approval after candidate checks.
- Realtime, if enabled, is metadata-only invalidation. REST/database reads remain authoritative; retain polling and reconciliation.
- Do not use real patient/staff information. EMS is not approved for real data or operational use until readiness review and explicit approval.
- Preserve the existing platform Release Manager, GitHub App integration and protected `deploy-release.yml`.

The full durable rules are in [`docs/architecture/INVARIANTS.md`](docs/architecture/INVARIANTS.md) and [`AGENTS.md`](AGENTS.md).

## 5. Repository revamp plan

**Phase 1 — Documentation foundation (this release):** readable README/docs index; one-purpose manuals; concise HANDOFF; expanded human source map; clear technical deployment vs mobile owner guide; updated EMS-0014 evidence; no runtime feature changes.

**Phase 2 — Source inventory and naming:** trace imports, callers, tests, dynamic imports, workflow paths and documentation links for every source file. Then propose keep/rename/merge/remove decisions. Known misleading path: `backend/backend_routes_example.js` contains real route code; do not treat it as an example or delete it.

**Phase 3 — Module boundaries:** refactor oversized modules and duplicate responsibilities only with dependency maps and regression coverage.

**Phase 4 — Automated repository hygiene:** add validated Markdown-link and reference checks, orphan-file inventory and stale-doc checks after the full link set is audited.

**Phase 5 — Full acceptance:** browser/phone workflow QA, tenant/security regression, production build and deployment evidence.

Do not combine Phase 2 file renames with this documentation cleanup. Keep source paths stable until the reference audit is complete.

## 6. Owner workflow — phone-first

The owner uses GitHub on a phone. Default to one validated ZIP directly in `uploads/`:

1. Download the exact archive supplied by the assistant.
2. Open the repository and `uploads/`.
3. Ensure no failed/pending archive remains; inspect failed Actions before deleting one.
4. Tap **Add file → Upload files**, select the ZIP without renaming/extracting, and commit to `main`.
5. Inspect the automatically triggered **Update and set up** run, then the receipt and follow-up **EMS CI**.
6. Confirm Vercel/Release Manager deployment and live `/api/version` separately.

Do not ask the owner to run local Git, extract files, upload the package's inner files, use root `ems-update.zip` or manually run the workflow for a normal release. Manual dispatch is only for exact pending-path recovery or explicit approval of a declared migration.

Detailed steps and failure recovery are in [`docs/operations/OWNER_GUIDE.md`](docs/operations/OWNER_GUIDE.md). Workflow files are protected companions and never belong in ordinary ZIPs.

## 7. Verification commands

Run only in a safe environment matching CI. Backend integration tests destroy/rebuild their test schema; use a disposable PostgreSQL 16 + PostGIS database only.

```bash
# Repository root
node scripts/check-project-map.mjs

# Backend
cd backend
npm ci --no-audit --no-fund
TEST_DATABASE_URL="postgres://<test-owner>:<test-password>@127.0.0.1:5432/<empty-disposable-db>" npm test

# Web
cd web
npm ci --no-audit --no-fund
npm test
npm run build
```

The CI workflow uses Node.js 26. Do not claim these commands were run unless their actual output was observed. See [`docs/quality/TESTING_AND_ACCEPTANCE.md`](docs/quality/TESTING_AND_ACCEPTANCE.md).

## 8. Next actions

1. Verify EMS-0015's permanent receipt, candidate preflight and post-publication CI after the package is processed.
2. Verify the existing Vercel backend outside-root setting and live `/api/version` before claiming production deployment.
3. Begin Phase 2: full source inventory, dependency graph and evidence-backed filename/ownership report. Do not rename or delete files before that report is reviewed.

## 9. EMS-0015 delivery scope

**Updated:** `README.md`, `AGENTS.md`, `PROJECT_MAP.md`, `DEPLOYMENT.md`, `docs/operations/UPDATE_PROCESS.md`, `docs/roadmap/ROADMAP.md`, `docs/decisions/0001-single-live-source-versioning.md`, `HANDOFF.md`, `project-map.json`, `version.json`, `web/src/__tests__/ems_version.test.jsx` and the `.ems-project.json` merge-current signal.

**Created:** `docs/README.md`, `docs/product/PRODUCT_OVERVIEW.md`, `docs/architecture/SYSTEM_OVERVIEW.md`, `docs/quality/TESTING_AND_ACCEPTANCE.md`, `docs/operations/OWNER_GUIDE.md`, `docs/decisions/README.md`, `docs/features/README.md` and `docs/history/README.md`.

**Preserved/generated by the updater:** the exact pre-cleanup live HANDOFF is copied to `releases/EMS-0015/HANDOFF-BEFORE-CLEANUP.md` before the concise HANDOFF replaces it. The package itself does not include workflow files, SQL/DDL or deletions. The separate protected workflow companion must be committed before this package is uploaded.

The schema-v3 manifest records the source baseline, release identity, HANDOFF base/target revisions, embedded base SHA-256 and all payload SHA-256 values. The updater derives ordinary target-file base hashes from Git at `base_commit`. The uploaded archive SHA-256 is recorded by the updater and permanent release receipt; it is not embedded in this HANDOFF because that would create a self-referential archive hash.

## 10. Handoff maintenance

After every task/release, keep this file concise and current. Record: full source SHA; version/release/HANDOFF revision; decisions; files changed; manifest and hash details; DDL status; exact tests/commands and observed results; failed/unrun checks; release receipt; CI; production/live evidence; owner-reported facts; open risks; next action. Move superseded explanatory history to `docs/history/` or preserve a prior complete HANDOFF in the release backup—do not append another duplicate instruction block to this current-state file.
