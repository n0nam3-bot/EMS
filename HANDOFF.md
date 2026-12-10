<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0033","release_sequence":33,"revision":33} -->
# EMS Handoff — Current Project State

This is the concise operating snapshot. Follow [`AGENTS.md`](AGENTS.md), [`PROJECT_MAP.md`](PROJECT_MAP.md), [`docs/README.md`](docs/README.md), and [`docs/architecture/INVARIANTS.md`](docs/architecture/INVARIANTS.md) before changing source.

## 0.1 Verify public source and `main` HEAD

Resolve and record the full 40-character `main` commit before every task or release.

1. Prefer `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main` or an equivalent Git fetch.
2. If Git transport is unavailable, open a cache-busted `https://github.com/n0nam3-bot/EMS/commit/main.patch?cachebust=<unique-value>` and use its first `From <40-character-SHA>` line. Verify the subject, date and parent. Do not infer HEAD from a cached branch page or an upload commit.
3. Read the complete SHA-pinned `HANDOFF.md`, `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, `docs/architecture/SOURCE_INVENTORY.md`, `version.json`, `.ems-project.json`, latest deployment receipt, latest release audit and `.github/workflows/update-and-setup.yml`.
4. Reconcile the immutable commit, version, registry, receipt and post-publication CI. Candidate preflight, post-publication CI, Vercel deployment and live `/api/version` are separate evidence.
5. If evidence disagrees, stop and resolve it against immutable commit-pinned files. Never prepare from an ambiguous baseline.

## 1. EMS-0032 applied source state and EMS-0033 target

| Item | Verified state / evidence |
|---|---|
| Repository | [`n0nam3-bot/EMS`](https://github.com/n0nam3-bot/EMS), branch `main` |
| Verified `main` HEAD / `git log -1` equivalent | `5d63e497c1eb57731e0c5d4b1622bf390484790d` — “Apply EMS-0032 (validated EMS update)”; parent `788d24447bbcd81e518fec3950496036372083aa`; dated `2026-12-10T02:22:59Z`. The SHA-pinned commit patch, release receipt and root version metadata agree. |
| Applied application version | **EMS-0032** · sequence 32 · backend build marker 20, verified by `version.json` and `.ems-project.json` at this HEAD. |
| EMS-0032 source base | `1d3d4948cb667471fa0240bb6b199a8b07e63415` — applied EMS-0031 commit. |
| EMS-0032 package / receipt | `releases/EMS-0032/deployment-receipt.json`; archive SHA-256 `d999cfb059b2cd89e52815aba669cb1f63f4d649da325db846bfed706c83eb0a`; state `applied`; `requires_database:false`. |
| EMS-0032 candidate preflight | Receipt records successful backend/PostgreSQL 16 + PostGIS tests, web tests and production build. The release was a documentation/registry reconciliation; it did not change application source, SQL, permissions or workflow files. |
| Post-publication EMS CI | **Not independently confirmed for EMS-0032 in this review.** Do not infer a follow-up CI run from the candidate preflight receipt. |
| Latest published application-source static audit | [`docs/architecture/audits/EMS-0031-reference-audit.md`](docs/architecture/audits/EMS-0031-reference-audit.md): 173 files, 101 source modules, 104 dependency files, 196 resolved static dependencies, 0 unresolved imports and 0 broken local Markdown links. EMS-0032 changed documentation only, so EMS-0031 remains the latest generated application-source audit. |
| Vercel / live `/api/version` | **Not independently verified after EMS-0032.** The Vercel Git integration and production-branch setting are external project settings. Repository publication and candidate preflight do not prove that Production is currently serving this HEAD. |
| Shared-version rule | Root `version.json` on `main` is the one application-version authority. Every company on the shared deployment uses the same deployed application version; there are no company-specific version pins or separately runnable historical releases. |
| Legacy deployment selector | The Platform Release Manager version selector and `.github/workflows/deploy-release.yml` manual historical-version workflow are abandoned/dormant. Do not run or use them to select a version. Keep their code untouched until a separate dependency/configuration review and removal decision. |
| HANDOFF base for this package | Exact current revision 32 (`.ems-handoff-base.md`), SHA-256 `c0a645926161a99877c5bcc74b216b262160b516c6836537167c1fde6b14fe50`; this package advances to revision 33 using Protocol v3 three-way merge. |
| EMS-0033 target | Sequence 33 · HANDOFF revision 33 · backend build marker remains 20 · documentation-only shared-version/deployment-policy reconciliation · `requires_database:false`. |

The EMS-0032 applied source commit is the immutable base for this EMS-0033 package. Protocol v3 derives ordinary file base hashes from this Git commit; the manifest carries an explicit SHA-256 only for the exact embedded HANDOFF merge base. Do not reuse the EMS-0031 or earlier source base.

Canonical route implementations now live under `backend/routes/` for Incidents, Fleet, Schedule, Units, Compliance, Facilities and Inspections. The EMS-0031 move retains `backend/backend_routes_inspections.js` as a compatibility re-export. The established server mount order remains QA → Inspections → Facilities → Schedule. Former flat paths remain until a separate manual dynamic/runtime-reference review and checksum-verified deletion release.

## 2. Audit baseline and manual findings

The latest published static audit is [`docs/architecture/audits/EMS-0031-reference-audit.md`](docs/architecture/audits/EMS-0031-reference-audit.md), generated from the exact EMS-0031 candidate tree during hosted preflight. It reports 173 files, 101 source modules, 104 dependency files, 196 resolved static relative dependencies, 0 unresolved imports, 157 Markdown links and 0 unresolved local Markdown links. These are static EMS-0031 snapshot counts, not a guarantee that every computed/runtime reference or browser behavior was traced.

The scanner distinguishes production runtime, package/operations entrypoints and automated tests. It follows configured static JS/JSX imports, literal dynamic imports and `require`, CSS/SCSS `@import`, configured test roots, direct `node` package scripts and workflow entrypoints. It does not trace every computed/runtime reference, generated path, framework convention, remote integration or browser behavior. EMS-0029 reconciled the roadmap, source inventory, target architecture and docs index with the Compliance route migration; EMS-0030 updated those records for Facilities; EMS-0031 completed the Inspections path migration and published the matching static audit. EMS-0032 reconciled current-state documentation and release metadata; it did not change application code. EMS-0033 clarifies the single-main-version policy and marks the historical manual version selector as abandoned/dormant without changing workflows or application behavior.

Preserve these manual findings:

- `backend/api-client.js` is imported by backend tests. `backend/migrate.js` is both an operational package-script entrypoint and a backend-test dependency. Neither is unused.
- `backend/scripts/dev_token.js` is a local-only development/testing JWT utility. Retain it pending a separate review; never run it in production or commit private keys.
- The canonical Units router at `backend/routes/units.routes.js` is a production route mounted by `backend/server.js` after `locationRoutes` and before `complianceRoutes`. It lists active units with live coordinates, assigned crew and attached fleet-vehicle status, and handles unit-status transitions/history/events/overrides.
- The canonical Units route imports `withTenant`, `requireAuth`, `broadcastUnitStatusChange`, and dispatch transition/audit helpers from sibling backend modules. Its prior flat path remains a compatibility re-export.
- Existing `backend/tests/dispatch-lifecycle.test.js` covers the unit status lifecycle, allowed/denied transitions, assignment races, event/history behavior, crew-only-own-unit restrictions, override restrictions and return-to-service crew requirements. `backend/tests/api-client.test.js` covers the `/units` response shape, including an empty crew array for an unstaffed unit. EMS-0027 adds a module-identity and server-registration-order test; it does not replace those functional tests.
- Backend integration tests use a disposable PostgreSQL 16 + PostGIS database and can drop/recreate `public`. Never point them at production, staging-with-data or another valuable database.
- The Compliance `/pcr-review` endpoint is a read-only GET guarded by `requireAuth` and `requireRole("qa_qi", "compliance_officer", "read_only_auditor")`. It reads through `withTenant(req.user.tenantId)` and calls `auditView` for the patient-care-record list. It does not approve or flag charts. EMS-0028 aggregates `pcr_completeness_check(p.pcr_id)` once per pending PCR with a `LEFT JOIN LATERAL`, preserving the `passed`, `total` and `failed` response fields. This query optimization does not change authorization, tenant context, audit behavior or route registration.
- The Compliance implementation now lives at `backend/routes/compliance.routes.js`; the old `backend/backend_routes_compliance.js` path is a one-line compatibility re-export. EMS-0029 changes only the module path and import. Its three endpoint contracts, PCR read-only reviewer roles, `withTenant` scope and `auditView` call remain unchanged.
- The Facilities router provides authenticated tenant-scoped facility reads and supervisor/IT-admin create/update operations. Preserve `withTenant(req.user.tenantId)` on every facilities database access, the `FACILITY_TYPES` contract, active/all filtering and bounded pagination, geocoding behavior, coordinate handling, duplicate conflict/404 responses and existing response fields. EMS-0030 changes only the module path and retains the prior path as a compatibility re-export.
- The Inspections router exposes authenticated checklist and unit-check status reads, supervisor/IT-admin checklist editing/import and periodic vehicle inspections, and current-crew/clinical-role-gated vehicle/BLS/ALS checks. Preserve `router.use(requireAuth)`, `ADMIN = requireRole("supervisor", "it_admin")`, all existing unit/driver/clinical checks, every `withTenant(req.user.tenantId)` boundary, SQL, table writes and response fields. EMS-0031 changes only the module path; its mount remains after QA and before Facilities.
- Compatibility aliases for Incidents, Fleet, Schedule, Units and Compliance are one-line re-exports, not duplicate business logic. EMS-0030 added Facilities to that set; EMS-0031 adds Inspections. Keep all aliases until manual dynamic/runtime-reference review and regression tests justify a separate checksum-verified deletion release.

## 3. Architecture and safety invariants

- Maintain one active application tree. `backend/` and `web/` are the application roots; `releases/` stores manifests, receipts, audit evidence and narrowly justified backups; `uploads/` is the single pending ZIP inbox.
- Keep `backend/server.js` and `web/src/main.jsx` as stable composition roots while modules are migrated behind them incrementally.
- PostgreSQL remains authoritative for agency data. Preserve restricted runtime roles, row-level security, server-derived tenant/user context, MFA/session controls, audit integrity, immutable incident history and mutual-aid privacy.
- Never trust client-supplied tenant or user IDs as authorization context. Frontend visibility is not authorization.
- Do not change dispatch permissions, clinical access, authentication, account lifecycle or tenant isolation under unrelated structural work. Permission changes remain deferred.
- Routine structure and documentation releases declare `requires_database:false`. DDL requires explicit manifest declaration, disposable upgrade testing and separate owner approval.
- Preserve unit status transition rules, row locking, tenant-scoped `withTenant`, crew-only-own-unit checks, supervisor/dispatcher override checks, reason validation, status history, incident events and metadata-only status broadcasts.
- Preserve Compliance PCR Review as a read-only, authenticated, tenant-scoped and audited listing. Its reviewer role gate remains `qa_qi`, `compliance_officer` or `read_only_auditor`; do not add approval/flagging writes or widen access during structural route migration.
- Realtime remains a metadata-only invalidation hint; authenticated REST/database reads and reconciliation remain authoritative.
- Use invented/demo data only. EMS is not approved for real patient or staff information.

## 4. Architecture and migration state

The intended destination and route boundaries are in [`docs/architecture/TARGET_ARCHITECTURE.md`](docs/architecture/TARGET_ARCHITECTURE.md). `backend/routes/` contains canonical Incidents, Fleet, Schedule, Units, Compliance, Facilities and Inspections modules. Other route domains remain at their current paths until reviewed individually.

- EMS-0021 published the cleaned documentation foundation and target architecture; EMS CI #82 passed on its exact apply commit.
- EMS-0022 added incident API regression coverage; hosted preflight and EMS CI #83 passed.
- EMS-0023 moved Incidents to `backend/routes/incidents.routes.js`; EMS CI #84 passed on exact apply commit `025bb848fbe19710df1484b1f3730025172b8ea1`.
- EMS-0024 moved Fleet to `backend/routes/fleet.routes.js`; EMS CI #85 passed on exact apply commit `0bc31890718825d5465cdc2c5fb5f4996c0fd9ae`.
- EMS-0025 added Schedule API regression coverage. The corrected fixture keeps login `users.user_id` distinct from generated `crew_members.crew_member_id`; hosted preflight and EMS CI #88 passed on exact apply commit `1db3832a162fae8f80326669e475488bfe0d5c6d`.
- EMS-0026 published the Schedule route migration to `backend/routes/schedule.routes.js`; candidate preflight and EMS CI #89 passed on exact apply commit `46fc4f4c4b11c178f472efd5d9687b341619f25b`.
- EMS-0027 published the Units route-path migration to `backend/routes/units.routes.js`, retaining the previous flat path as a compatibility re-export and preserving the server mount position. Its hosted candidate preflight passed backend/PostGIS, web tests and production build; the deployment receipt and EMS-0027 static audit remain immutable evidence.
- EMS-0028 optimized the existing read-only Compliance PCR Review query using a lateral aggregate and added a source-contract regression test. Its hosted candidate preflight passed and the source release was published; EMS-0029 carried forward the resulting implementation.
- EMS-0029 moved the unchanged Compliance router implementation into `backend/routes/compliance.routes.js`, preserved the legacy path as a one-line re-export, and retained server mount order. Its corrected hosted preflight passed, and the generated audit reports 165 files, 190 resolved relative dependencies and no unresolved imports/local links. The owner-supplied manual EMS CI #98 log checked out `abb608d1389719f804b8ed8af7a28c0af2434e69` (the EMS-0029 apply commit and EMS-0030 package base): 126/126 backend tests, 120 web tests across 7 files and production build passed. Because the event was `workflow_dispatch`, this proves those tests passed on the EMS-0029 source, not that an automatic `workflow_run` started after EMS-0030 publication or that EMS-0030 itself was tested.
- EMS-0030 moved the existing Facilities router implementation into `backend/routes/facilities.routes.js`, retained the former path as a self-identifying compatibility re-export, and preserved the mount after Inspections and before Schedule. It was applied at `e6ef32c93827c65a7465ac4358dbf81fc43b6b8d`; its receipt records successful backend/PostgreSQL 16 + PostGIS, web-test and production-build candidate preflight. The generated EMS-0030 audit reports 169 files, 99 source modules, 193 resolved dependencies and no unresolved imports or local Markdown links. No endpoint, SQL, role, tenant, audit or schema behavior changed; no database migration.
- EMS-0031 moved the existing Inspections router to `backend/routes/inspections.routes.js`, retained `backend/backend_routes_inspections.js` as a compatibility re-export, and preserved QA → Inspections → Facilities → Schedule registration order. Its corrected package was based on `e6ef32c93827c65a7465ac4358dbf81fc43b6b8d`, applied at `1d3d4948cb667471fa0240bb6b199a8b07e63415`, and declared no database upgrade or endpoint/SQL/role/tenant/schema behavior change.
- EMS-0031 candidate preflight passed backend/PostgreSQL 16 + PostGIS tests, web tests and production build. Its generated static audit reports 173 files, 101 source modules, 104 dependency files, 196 resolved dependencies, 0 unresolved imports and 0 broken local Markdown links.
- EMS CI #101 passed on exact apply commit `1d3d4948cb667471fa0240bb6b199a8b07e63415` via the automatic `workflow_run` trigger. The run completed backend/PostgreSQL 16 + PostGIS tests and web tests/production build. This verifies post-publication CI, not Vercel deployment.
- Vercel deployment and live `/api/version` after EMS-0031 remain unverified and must be checked as a separate deployment gate.

## 5. Known technical debt and deferred decisions

- Compatibility aliases remain for Incidents, Fleet, Schedule, Units, Compliance, Facilities and Inspections (after EMS-0031 applies). Do not remove any alias based solely on static scanner output; use a separate manual runtime-reference review and exact checksum-verified deletion declaration.
- `backend/scripts/dev_token.js` remains local-only pending separate review.
- The former Platform Release Manager version selector and `.github/workflows/deploy-release.yml` are abandoned/dormant. Do not use them to select historical versions or deploy a per-company release. Their source and workflow remain in place pending a separate dependency/configuration review and an explicitly scoped retirement decision.
- The current production source is intended to be the one shared application version from `main`; the Vercel Git integration/production-branch setting is external configuration and has not been independently verified. Confirm the deployed source commit and live `/api/version` observationally; do not invoke the abandoned version selector.
- Browser `localStorage` session storage, the unapproved final dispatch permission matrix, incomplete clinical encryption/key management and ePCR workflow gaps, audit anchoring/coverage, and lack of independent security/operational readiness review remain open. Do not represent EMS as ready for real patient/staff data.
- Keep future route migrations, frontend organization, database structures, permission changes, authentication, clinical workflow changes and realtime changes isolated from one another. The automatic post-updater CI trigger is verified by EMS CI #101 on the exact EMS-0031 apply commit; do not reopen that workflow without a separate failure or requirement.

## 6. Verification and delivery evidence

Record only commands actually executed and observed results. Keep these gates separate:

1. Local package construction and archive/manifest/hash checks.
2. Protocol v3 candidate preflight: backend PostgreSQL 16 + PostGIS suite, web tests and production build.
3. Source publication and deployment receipt.
4. Post-publication EMS CI on the exact apply commit.
5. Vercel deployment and live `/api/version` confirmation.
6. Owner/browser acceptance on desktop and phone.

EMS-0031 is applied at exact source commit `1d3d4948cb667471fa0240bb6b199a8b07e63415`. Its `releases/EMS-0031/deployment-receipt.json` records the corrected archive SHA-256 `d539782b4fe24cd55a61ddbca7b5394a5235cacdd488d3160ed49c6454118c8c`, source base `e6ef32c93827c65a7465ac4358dbf81fc43b6b8d`, no database upgrade, and successful candidate backend/PostgreSQL 16 + PostGIS tests, web tests and production build. The generated EMS-0031 static audit reports 173 files, 101 source modules, 104 dependency files, 196 resolved static dependencies, 0 unresolved imports and 0 broken local Markdown links. EMS CI #101 ([run](https://github.com/n0nam3-bot/EMS/actions/runs/48452344238)) passed on the exact EMS-0031 apply commit through `workflow_run`, completing backend/PostGIS and web tests/build. Vercel deployment, live `/api/version` and owner/browser acceptance remain separate, unverified gates. EMS-0032 is applied at exact source commit `5d63e497c1eb57731e0c5d4b1622bf390484790d`. Its receipt records archive SHA-256 `d999cfb059b2cd89e52815aba669cb1f63f4d649da325db846bfed706c83eb0a`, source base `1d3d4948cb667471fa0240bb6b199a8b07e63415`, no database upgrade, and successful candidate backend/PostgreSQL 16 + PostGIS tests, web tests and production build. Post-publication EMS CI for EMS-0032 has not been independently confirmed in this review. Vercel Production deployment, the actual deployed source commit, live `/api/version` and owner/browser acceptance remain unverified.

## 7. Reproducible project checks

From the repository root, run the Inspections migration checks and repository-wide checks:

```bash
node --check backend/routes/inspections.routes.js
node --check backend/backend_routes_inspections.js
node --check backend/server.js
node --test backend/tests/inspections-router-module-location.test.js
node --test backend/tests/repository-entrypoint-audit.test.js
node scripts/check-project-map.mjs
node scripts/check-repository-references.mjs
```

Backend integration tests require an empty disposable PostgreSQL 16 + PostGIS database. The suite may drop the `public` schema and reset the test runtime-role password. Never use production or any database containing valuable data:

```bash
cd backend
npm ci --no-audit --no-fund
TEST_DATABASE_URL="postgres://<test-owner>:<test-password>@localhost:5432/<empty-disposable-db>" npm test
```

Frontend checks:

```bash
cd web
npm ci --no-audit --no-fund
npm test
npm run build
```

## 8. Mobile owner release procedure

For a normal release, upload exactly one schema-v3 ZIP named `EMS-####-<lowercase-title-slug>.zip` directly into `uploads/` using GitHub's web interface on a phone and commit to `main`. Do not extract it, upload inner files individually, use local Git, use a root `ems-update.zip` or manually click **Run workflow**. A normal `uploads/` commit triggers Protocol v3 automatically. Exactly one pending ZIP is allowed.

Never include `.github/workflows/` in an ordinary package. Never weaken base-commit ancestry, changed-target hashes, archive-membership, registry merge, HANDOFF or database-approval guards to force a release.

## 9. Next action

EMS-0033 is a documentation-only reconciliation of the single-main-version deployment policy. Upload exactly one validated `EMS-0033-single-main-version-deployment-policy.zip` to `uploads/`. Protocol v3 must validate the exact EMS-0032 base commit `5d63e497c1eb57731e0c5d4b1622bf390484790d`, merge HANDOFF revision 32 → 33, and run its standard candidate checks before publication. Confirm the EMS-0033 receipt and resulting version/registry state before preparing another release.

All companies use the one application version represented by root `version.json` on `main` and served by the single shared deployment. Do not use or manually run the abandoned Platform Release Manager / **Deploy published EMS release** historical-version selector. The intended production model is the existing Vercel project tracking current `main`; verify the Vercel Production deployment's source commit and live `/api/version` without selecting an older release. The Git integration/production-branch setting is external to the repository and remains unverified here. If it is not configured to track `main`, treat that as a separate Vercel configuration task; do not restore per-company or historical version selection as a workaround.

After this documentation policy release, the next product acceptance work remains Reports (R7): define and validate metrics, event-based timelines, role/tenant boundaries, privacy and desktop/phone behavior before feature expansion. Keep Audit (R8), Realtime (R9), theme acceptance (R17), staffing/driver eligibility (R18), permission changes, database work and retirement of the legacy Release Manager/deploy workflow isolated. Real patient/staff data remains prohibited; use invented/demo data only.
<!-- EMS-HANDOFF-RECONCILIATION:START -->
### HANDOFF merge reconciliation (automatically maintained)

Release **EMS-0033** merged cleanly with the current `main` handoff. The updater strips and regenerates the machine metadata marker separately from human text.
<!-- EMS-HANDOFF-RECONCILIATION:END -->
