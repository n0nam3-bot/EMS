<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0027","release_sequence":27,"revision":27} -->
# EMS Handoff — Current Project State

This is the concise operating snapshot. Follow [`AGENTS.md`](AGENTS.md), [`PROJECT_MAP.md`](PROJECT_MAP.md), [`docs/README.md`](docs/README.md), and [`docs/architecture/INVARIANTS.md`](docs/architecture/INVARIANTS.md) before changing source.

## 0.1 Verify public source and `main` HEAD

Resolve and record the full 40-character `main` commit before every task or release.

1. Prefer `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main` or an equivalent Git fetch.
2. If Git transport is unavailable, open a cache-busted `https://github.com/n0nam3-bot/EMS/commit/main.patch?cachebust=<unique-value>` and use its first `From <40-character-SHA>` line. Verify the subject, date and parent. Do not infer HEAD from a cached branch page or an upload commit.
3. Read the complete SHA-pinned `HANDOFF.md`, `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, `docs/architecture/SOURCE_INVENTORY.md`, `version.json`, `.ems-project.json`, latest deployment receipt, latest release audit and `.github/workflows/update-and-setup.yml`.
4. Reconcile the immutable commit, version, registry, receipt and post-publication CI. Candidate preflight, post-publication CI, Vercel deployment and live `/api/version` are separate evidence.
5. If evidence disagrees, stop and resolve it against immutable commit-pinned files. Never prepare from an ambiguous baseline.

## 1. Verified operating state and EMS-0027 target

| Item | Verified state / release target |
|---|---|
| Repository | [`n0nam3-bot/EMS`](https://github.com/n0nam3-bot/EMS), branch `main` |
| Verified source base | EMS-0026 apply commit `46fc4f4c4b11c178f472efd5d9687b341619f25b` |
| Application version at base | EMS-0026 · sequence 26 · backend build marker 20 |
| HANDOFF at base | EMS-0026 · revision 26 |
| EMS-0026 receipt | `releases/EMS-0026/deployment-receipt.json`; preflight passed backend/PostGIS, web tests and production build. |
| EMS-0026 post-publication CI | EMS CI #89 passed on exact apply commit `46fc4f4c4b11c178f472efd5d9687b341619f25b`; run [48372716596](https://github.com/n0nam3-bot/EMS/actions/runs/48372716596). |
| EMS-0026 audit | `docs/architecture/audits/EMS-0026-reference-audit.md` is the published post-Schedule report. It records 156 files, 92 source modules, 95 dependency files, 3 style modules, 184 resolved static relative dependencies, 0 unresolved imports, 144 Markdown links and 0 unresolved local links. |
| EMS-0027 target | Sequence 27 · HANDOFF revision 27 · backend build marker remains 20. This release moves only the Units route implementation and reconciles current documentation. |
| Production/live version | Vercel deployment and live `/api/version` are not established by source publication or CI alone; verify independently. |

At the EMS-0026 source base (before this EMS-0027 candidate is applied), canonical route implementations are `backend/routes/incidents.routes.js`, `backend/routes/fleet.routes.js` and `backend/routes/schedule.routes.js`. Their former flat paths remain compatibility re-exports. EMS-0027 moves the Units implementation from `backend/backend_routes_units.js` to `backend/routes/units.routes.js`, keeps the former path as a compatibility re-export, and preserves the server registration position after location and before compliance.

## 2. Audit baseline and manual findings

The latest published static audit at the source base is [`docs/architecture/audits/EMS-0026-reference-audit.md`](docs/architecture/audits/EMS-0026-reference-audit.md). Its counts are an EMS-0026 snapshot, not EMS-0027 results. The EMS-0027 candidate test generates [`docs/architecture/audits/EMS-0027-reference-audit.md`](docs/architecture/audits/EMS-0027-reference-audit.md) from the exact candidate tree during hosted preflight; it becomes release evidence only if the candidate gates pass and the report is published.

The scanner distinguishes production runtime, package/operations entrypoints and automated tests. It follows configured static JS/JSX imports, literal dynamic imports and `require`, CSS/SCSS `@import`, configured test roots, direct `node` package scripts and workflow entrypoints. It does not trace every computed/runtime reference, generated path, framework convention, remote integration or browser behavior.

Preserve these manual findings:

- `backend/api-client.js` is imported by backend tests. `backend/migrate.js` is both an operational package-script entrypoint and a backend-test dependency. Neither is unused.
- `backend/scripts/dev_token.js` is a local-only development/testing JWT utility. Retain it pending a separate review; never run it in production or commit private keys.
- The existing Units router is a production route mounted by `backend/server.js` after `locationRoutes` and before `complianceRoutes`. It lists active units with live coordinates, assigned crew and attached fleet-vehicle status, and handles unit-status transitions/history/events/overrides.
- The Units route imports `withTenant`, `requireAuth`, `broadcastUnitStatusChange`, and dispatch transition/audit helpers from sibling backend modules. EMS-0027 changes only their relative import prefixes because the canonical file moves one directory deeper.
- Existing `backend/tests/dispatch-lifecycle.test.js` covers the unit status lifecycle, allowed/denied transitions, assignment races, event/history behavior, crew-only-own-unit restrictions, override restrictions and return-to-service crew requirements. `backend/tests/api-client.test.js` covers the `/units` response shape, including an empty crew array for an unstaffed unit. EMS-0027 adds a module-identity and server-registration-order test; it does not replace those functional tests.
- Backend integration tests use a disposable PostgreSQL 16 + PostGIS database and can drop/recreate `public`. Never point them at production, staging-with-data or another valuable database.
- Compatibility aliases for Incidents, Fleet and Schedule are one-line re-exports, not duplicate business logic. EMS-0027 adds the Units alias. Keep all aliases until manual dynamic/runtime-reference review and regression tests justify a separate checksum-verified deletion release.

## 3. Architecture and safety invariants

- Maintain one active application tree. `backend/` and `web/` are the application roots; `releases/` stores manifests, receipts, audit evidence and narrowly justified backups; `uploads/` is the single pending ZIP inbox.
- Keep `backend/server.js` and `web/src/main.jsx` as stable composition roots while modules are migrated behind them incrementally.
- PostgreSQL remains authoritative for agency data. Preserve restricted runtime roles, row-level security, server-derived tenant/user context, MFA/session controls, audit integrity, immutable incident history and mutual-aid privacy.
- Never trust client-supplied tenant or user IDs as authorization context. Frontend visibility is not authorization.
- Do not change dispatch permissions, clinical access, authentication, account lifecycle or tenant isolation under unrelated structural work. Permission changes remain deferred.
- Routine structure and documentation releases declare `requires_database:false`. DDL requires explicit manifest declaration, disposable upgrade testing and separate owner approval.
- Preserve unit status transition rules, row locking, tenant-scoped `withTenant`, crew-only-own-unit checks, supervisor/dispatcher override checks, reason validation, status history, incident events and metadata-only status broadcasts.
- Realtime remains a metadata-only invalidation hint; authenticated REST/database reads and reconciliation remain authoritative.
- Use invented/demo data only. EMS is not approved for real patient or staff information.

## 4. Architecture and migration state

The intended destination and route boundaries are in [`docs/architecture/TARGET_ARCHITECTURE.md`](docs/architecture/TARGET_ARCHITECTURE.md). `backend/routes/` now contains canonical Incidents, Fleet and Schedule modules; EMS-0027 adds Units. Other routes remain at their current paths until reviewed individually.

- EMS-0021 published the cleaned documentation foundation and target architecture; EMS CI #82 passed on its exact apply commit.
- EMS-0022 added incident API regression coverage; hosted preflight and EMS CI #83 passed.
- EMS-0023 moved Incidents to `backend/routes/incidents.routes.js`; EMS CI #84 passed on exact apply commit `025bb848fbe19710df1484b1f3730025172b8ea1`.
- EMS-0024 moved Fleet to `backend/routes/fleet.routes.js`; EMS CI #85 passed on exact apply commit `0bc31890718825d5465cdc2c5fb5f4996c0fd9ae`.
- EMS-0025 added Schedule API regression coverage. The corrected fixture keeps login `users.user_id` distinct from generated `crew_members.crew_member_id`; hosted preflight and EMS CI #88 passed on exact apply commit `1db3832a162fae8f80326669e475488bfe0d5c6d`.
- EMS-0026 published the Schedule route migration to `backend/routes/schedule.routes.js`; candidate preflight and EMS CI #89 passed on exact apply commit `46fc4f4c4b11c178f472efd5d9687b341619f25b`.
- EMS-0027 is the prepared Units route-path migration. It preserves the existing API implementation and its `/api` registration position, updates imports/maps/audit/test references and docs atomically, and keeps the old path as a compatibility re-export. Verify hosted candidate preflight, generated audit and post-publication CI after upload.

## 5. Known technical debt and deferred decisions

- Compatibility aliases remain for Incidents, Fleet, Schedule and (after EMS-0027 applies) Units. Do not remove any alias based solely on static scanner output; use a separate manual runtime-reference review and exact checksum-verified deletion declaration.
- `backend/scripts/dev_token.js` remains local-only pending separate review.
- Browser `localStorage` session storage, the unapproved final dispatch permission matrix, incomplete clinical encryption/key management and ePCR workflow gaps, audit anchoring/coverage, and lack of independent security/operational readiness review remain open. Do not represent EMS as ready for real patient/staff data.
- Do not bundle later backend routes, frontend organization, database structures, permission changes, authentication, clinical workflows or realtime changes into the Units path migration.

## 6. Verification and delivery evidence

Record only commands actually executed and observed results. Keep these gates separate:

1. Local package construction and archive/manifest/hash checks.
2. Protocol v3 candidate preflight: backend PostgreSQL 16 + PostGIS suite, web tests and production build.
3. Source publication and deployment receipt.
4. Post-publication EMS CI on the exact apply commit.
5. Vercel deployment and live `/api/version` confirmation.
6. Owner/browser acceptance on desktop and phone.

For EMS-0027, local package and syntax/map checks are preparation evidence only. Hosted candidate preflight, the generated EMS-0027 audit, source publication and exact post-publication CI remain unverified until the owner uploads the ZIP and the workflows finish.

## 7. Reproducible project checks

From the repository root:

```bash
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

After EMS-0027 is uploaded, verify its updater receipt, generated `EMS-0027-reference-audit.md`, all backend/PostGIS tests, web tests/build and post-publication CI on the exact apply commit. Confirm `backend/server.js` imports the canonical Units path, the old path is only the compatibility re-export, and the Units mount remains after location and before compliance. Review the fresh dependency graph before selecting another backend or frontend domain. Verify Vercel deployment and live `/api/version` independently.
