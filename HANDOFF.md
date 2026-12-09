<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0030","release_sequence":30,"revision":30} -->
# EMS Handoff — Current Project State

This is the concise operating snapshot. Follow [`AGENTS.md`](AGENTS.md), [`PROJECT_MAP.md`](PROJECT_MAP.md), [`docs/README.md`](docs/README.md), and [`docs/architecture/INVARIANTS.md`](docs/architecture/INVARIANTS.md) before changing source.

## 0.1 Verify public source and `main` HEAD

Resolve and record the full 40-character `main` commit before every task or release.

1. Prefer `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main` or an equivalent Git fetch.
2. If Git transport is unavailable, open a cache-busted `https://github.com/n0nam3-bot/EMS/commit/main.patch?cachebust=<unique-value>` and use its first `From <40-character-SHA>` line. Verify the subject, date and parent. Do not infer HEAD from a cached branch page or an upload commit.
3. Read the complete SHA-pinned `HANDOFF.md`, `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, `docs/architecture/SOURCE_INVENTORY.md`, `version.json`, `.ems-project.json`, latest deployment receipt, latest release audit and `.github/workflows/update-and-setup.yml`.
4. Reconcile the immutable commit, version, registry, receipt and post-publication CI. Candidate preflight, post-publication CI, Vercel deployment and live `/api/version` are separate evidence.
5. If evidence disagrees, stop and resolve it against immutable commit-pinned files. Never prepare from an ambiguous baseline.

## 1. Verified operating state and EMS-0030 target

| Item | Verified state / release target |
|---|---|
| Repository | [`n0nam3-bot/EMS`](https://github.com/n0nam3-bot/EMS), branch `main` |
| Verified EMS-0029 apply commit | `abb608d1389719f804b8ed8af7a28c0af2434e69` — “Apply EMS-0029 (validated EMS update)”; parent `86e7673801175208df12f0e281c98f041e9c4e53` (main HEAD before apply) |
| Application version at base | EMS-0029 · sequence 29 · backend build marker 20 |
| HANDOFF at base | EMS-0029 · revision 29 |
| EMS-0029 receipt | `releases/EMS-0029/deployment-receipt.json`; candidate preflight passed backend/PostgreSQL 16 + PostGIS tests, web tests and production build; source publication is recorded for `2026-12-09T22:55:43+00:00`. |
| Latest published static audit | `docs/architecture/audits/EMS-0029-reference-audit.md`: 165 files, 97 source modules, 190 resolved static relative dependencies, 0 unresolved imports, 147 Markdown links and 0 unresolved local links. This is an immutable EMS-0029 static snapshot, not deletion authority. |
| Post-publication EMS CI | Verified from the owner-supplied Actions log on exact apply commit `abb608d1389719f804b8ed8af7a28c0af2434e69`: 126/126 backend tests passed with PostgreSQL 16 + PostGIS; 7 web test files (120 tests) passed; production build completed. The run was manually dispatched (`workflow_dispatch`), so it does not prove that the automatic post-updater trigger ran. |
| Vercel/live `/api/version` | Not independently verified after EMS-0029. Production deployment and live version remain separate gates. |
| EMS-0030 target | Sequence 30 · HANDOFF revision 30 · backend build marker remains 20 · no database migration. |

At the verified EMS-0029 source base, canonical route implementations are `backend/routes/incidents.routes.js`, `backend/routes/fleet.routes.js`, `backend/routes/schedule.routes.js`, `backend/routes/units.routes.js` and `backend/routes/compliance.routes.js`. EMS-0030 moves Facilities to `backend/routes/facilities.routes.js`, retaining `backend/backend_routes_facilities.js` as a compatibility re-export. The server mount order remains Inspections → Facilities → Schedule.

## 2. Audit baseline and manual findings

The latest published static audit is [`docs/architecture/audits/EMS-0029-reference-audit.md`](docs/architecture/audits/EMS-0029-reference-audit.md), generated during EMS-0029 hosted candidate preflight and published with that release. It reports 165 files, 97 source modules, 190 resolved static relative dependencies, 0 unresolved imports, 147 Markdown links and 0 unresolved local links. These counts are a static EMS-0029 snapshot, not a guarantee that all runtime references or browser behaviors were traced.

The scanner distinguishes production runtime, package/operations entrypoints and automated tests. It follows configured static JS/JSX imports, literal dynamic imports and `require`, CSS/SCSS `@import`, configured test roots, direct `node` package scripts and workflow entrypoints. It does not trace every computed/runtime reference, generated path, framework convention, remote integration or browser behavior. EMS-0029 reconciled the roadmap, source inventory, target architecture and docs index with the applied Compliance route migration. EMS-0030 updates those records for Facilities and reserves a separate candidate-generated reference audit.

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
- Compatibility aliases for Incidents, Fleet, Schedule, Units and Compliance are one-line re-exports, not duplicate business logic. EMS-0030 adds Facilities to that set. Keep all aliases until manual dynamic/runtime-reference review and regression tests justify a separate checksum-verified deletion release.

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

The intended destination and route boundaries are in [`docs/architecture/TARGET_ARCHITECTURE.md`](docs/architecture/TARGET_ARCHITECTURE.md). `backend/routes/` contains canonical Incidents, Fleet, Schedule, Units, Compliance and (after EMS-0030) Facilities modules. Other route domains remain at their current paths until reviewed individually.

- EMS-0021 published the cleaned documentation foundation and target architecture; EMS CI #82 passed on its exact apply commit.
- EMS-0022 added incident API regression coverage; hosted preflight and EMS CI #83 passed.
- EMS-0023 moved Incidents to `backend/routes/incidents.routes.js`; EMS CI #84 passed on exact apply commit `025bb848fbe19710df1484b1f3730025172b8ea1`.
- EMS-0024 moved Fleet to `backend/routes/fleet.routes.js`; EMS CI #85 passed on exact apply commit `0bc31890718825d5465cdc2c5fb5f4996c0fd9ae`.
- EMS-0025 added Schedule API regression coverage. The corrected fixture keeps login `users.user_id` distinct from generated `crew_members.crew_member_id`; hosted preflight and EMS CI #88 passed on exact apply commit `1db3832a162fae8f80326669e475488bfe0d5c6d`.
- EMS-0026 published the Schedule route migration to `backend/routes/schedule.routes.js`; candidate preflight and EMS CI #89 passed on exact apply commit `46fc4f4c4b11c178f472efd5d9687b341619f25b`.
- EMS-0027 published the Units route-path migration to `backend/routes/units.routes.js`, retaining the previous flat path as a compatibility re-export and preserving the server mount position. Its hosted candidate preflight passed backend/PostGIS, web tests and production build; the deployment receipt and EMS-0027 static audit remain immutable evidence.
- EMS-0028 optimized the existing read-only Compliance PCR Review query using a lateral aggregate and added a source-contract regression test. Its hosted candidate preflight passed and the source release was published; EMS-0029 carried forward the resulting implementation.
- EMS-0029 moved the unchanged Compliance router implementation into `backend/routes/compliance.routes.js`, preserved the legacy path as a one-line re-export, and retained server mount order. Its corrected hosted preflight passed, and the generated audit reports 165 files, 190 resolved relative dependencies and no unresolved imports/local links. The owner-supplied manual post-publication CI log verifies exact apply SHA `abb608d1389719f804b8ed8af7a28c0af2434e69`: 126/126 backend tests, 120 web tests across 7 files and production build passed. This does not prove the automatic post-updater CI trigger or Vercel production deployment ran.
- EMS-0030 moves the existing Facilities router implementation into `backend/routes/facilities.routes.js`, keeps the old path as a self-identifying compatibility re-export, updates the server import without moving the registration slot after Inspections and before Schedule, adds module-identity/order regression tests, and updates repository-audit tests/config, project maps, route documentation and a distinct EMS-0030 report. No endpoint, SQL, role, tenant, audit or schema behavior changes; no database migration.

## 5. Known technical debt and deferred decisions

- Compatibility aliases remain for Incidents, Fleet, Schedule, Units, Compliance and (after EMS-0030 applies) Facilities. Do not remove any alias based solely on static scanner output; use a separate manual runtime-reference review and exact checksum-verified deletion declaration.
- `backend/scripts/dev_token.js` remains local-only pending separate review.
- Browser `localStorage` session storage, the unapproved final dispatch permission matrix, incomplete clinical encryption/key management and ePCR workflow gaps, audit anchoring/coverage, and lack of independent security/operational readiness review remain open. Do not represent EMS as ready for real patient/staff data.
- Keep future route migrations, frontend organization, database structures, permission changes, authentication, clinical workflow changes and realtime changes separate from the EMS-0030 Facilities path-only migration. Review the automatic post-updater CI trigger in a separate workflow-only release; do not bundle workflow changes into this router move.

## 6. Verification and delivery evidence

Record only commands actually executed and observed results. Keep these gates separate:

1. Local package construction and archive/manifest/hash checks.
2. Protocol v3 candidate preflight: backend PostgreSQL 16 + PostGIS suite, web tests and production build.
3. Source publication and deployment receipt.
4. Post-publication EMS CI on the exact apply commit.
5. Vercel deployment and live `/api/version` confirmation.
6. Owner/browser acceptance on desktop and phone.

EMS-0029 source publication and candidate receipt are verified by `releases/EMS-0029/deployment-receipt.json`; the corrected candidate passed backend/PostgreSQL 16 + PostGIS tests, web tests and production build. The owner-supplied manual EMS CI log ran on exact apply commit `abb608d1389719f804b8ed8af7a28c0af2434e69`: 126/126 backend tests passed, 7 web test files with 120 tests passed, and production build completed. The run was manually dispatched (`workflow_dispatch`); automatic post-updater trigger behavior remains unresolved. The EMS-0029 generated audit reports 165 files, 97 source modules, 190 resolved static dependencies, 0 unresolved imports and 0 broken local Markdown links. Vercel deployment/live `/api/version` and owner/browser acceptance remain unverified. For EMS-0030, local source preparation uses a reconstructed partial checkout assembled from the release chain; it is adequate to verify changed-file base hashes against EMS-0029, syntax and package metadata but is not the complete 165-file repository tree. Full audit generation, Facilities module-location test, full backend/PostGIS suite, web tests/build and candidate report must run in Protocol v3 hosted preflight. Do not claim an EMS-0030 test result until Actions completes.

## 7. Reproducible project checks

From the repository root, run the Facilities migration checks and repository-wide checks:

```bash
node --check backend/routes/facilities.routes.js
node --check backend/backend_routes_facilities.js
node --check backend/server.js
node --test backend/tests/facilities-router-module-location.test.js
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

After EMS-0030 is uploaded, verify the Protocol v3 candidate preflight: full backend PostgreSQL 16 + PostGIS suite, web tests and production build. Confirm the Facilities router identity/order test and repository-entrypoint audit pass, and that the hosted test overwrites `docs/architecture/audits/EMS-0030-reference-audit.md` with the exact candidate report showing no unresolved imports or broken local links. Verify source publication and the generated release receipt. Then run/verify post-publication EMS CI on the exact EMS-0030 apply commit, independently verify Vercel deployment and live `/api/version`, and complete Facilities/dispatch browser acceptance on desktop and phone.
Separately review why the manual CI run did not prove the automatic post-updater trigger ran. That investigation belongs in a separate workflow-only release; do not bundle it with route migration. Real patient/staff data remains prohibited pending explicit approval.

<!-- EMS-HANDOFF-RECONCILIATION:START -->
### HANDOFF merge reconciliation (automatically maintained)

Release **EMS-0030** merged cleanly with the current `main` handoff. The updater strips and regenerates the machine metadata marker separately from human text.
<!-- EMS-HANDOFF-RECONCILIATION:END -->
