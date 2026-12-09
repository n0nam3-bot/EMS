<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0029","release_sequence":29,"revision":29} -->
# EMS Handoff — Current Project State

This is the concise operating snapshot. Follow [`AGENTS.md`](AGENTS.md), [`PROJECT_MAP.md`](PROJECT_MAP.md), [`docs/README.md`](docs/README.md), and [`docs/architecture/INVARIANTS.md`](docs/architecture/INVARIANTS.md) before changing source.

## 0.1 Verify public source and `main` HEAD

Resolve and record the full 40-character `main` commit before every task or release.

1. Prefer `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main` or an equivalent Git fetch.
2. If Git transport is unavailable, open a cache-busted `https://github.com/n0nam3-bot/EMS/commit/main.patch?cachebust=<unique-value>` and use its first `From <40-character-SHA>` line. Verify the subject, date and parent. Do not infer HEAD from a cached branch page or an upload commit.
3. Read the complete SHA-pinned `HANDOFF.md`, `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, `docs/architecture/SOURCE_INVENTORY.md`, `version.json`, `.ems-project.json`, latest deployment receipt, latest release audit and `.github/workflows/update-and-setup.yml`.
4. Reconcile the immutable commit, version, registry, receipt and post-publication CI. Candidate preflight, post-publication CI, Vercel deployment and live `/api/version` are separate evidence.
5. If evidence disagrees, stop and resolve it against immutable commit-pinned files. Never prepare from an ambiguous baseline.

## 1. Verified operating state and EMS-0029 target

| Item | Verified state / release target |
|---|---|
| Repository | [`n0nam3-bot/EMS`](https://github.com/n0nam3-bot/EMS), branch `main` |
| Verified EMS-0028 source base | `cd03753d992c2f83447d6e1e76c64e905a53c9dd` — “Apply EMS-0028 (validated EMS update)”, parent `e6f20471ff06639bc8d7183ab46a223b332d368f` |
| Application version at base | EMS-0028 · sequence 28 · backend build marker 20 |
| HANDOFF at base | EMS-0028 · revision 28 |
| EMS-0028 receipt | `releases/EMS-0028/deployment-receipt.json`; candidate preflight passed backend/PostgreSQL 16 + PostGIS tests, web tests and production build; source publication recorded at `2026-12-09T22:26:24+00:00`. |
| Latest published static audit | `docs/architecture/audits/EMS-0027-reference-audit.md`: 160 files, 94 source modules, 97 dependency files, 187 resolved static relative dependencies, 0 unresolved imports, 148 Markdown links and 0 unresolved local links. EMS-0028 added one source-contract test; these counts remain the immutable EMS-0027 audit snapshot. |
| Post-publication EMS CI | Not verified on EMS-0028. The newest visible EMS CI #89 succeeded on EMS-0026 apply commit `46fc4f4c4b11c178f472efd5d9687b341619f25b`, before EMS-0028 was published. |
| Vercel/live `/api/version` | Not verified after EMS-0028. The only visible production deployment workflow run is December 8, before EMS-0028 publication; live version endpoint could not be independently retrieved. |
| EMS-0029 target | Sequence 29 · HANDOFF revision 29 · backend build marker remains 20 · no database migration. |

At the verified EMS-0028 source base, canonical route implementations are `backend/routes/incidents.routes.js`, `backend/routes/fleet.routes.js`, `backend/routes/schedule.routes.js` and `backend/routes/units.routes.js`. EMS-0029 moves Compliance to `backend/routes/compliance.routes.js`, with `backend/backend_routes_compliance.js` retained as a one-line compatibility re-export. The server mount order remains Units → Compliance → PCR.

## 2. Audit baseline and manual findings

The latest published static audit is [`docs/architecture/audits/EMS-0027-reference-audit.md`](docs/architecture/audits/EMS-0027-reference-audit.md), generated during the EMS-0027 hosted candidate preflight and published with that release. It reports 160 files, 94 source modules, 97 dependency files, 187 resolved static relative dependencies, 0 unresolved imports, 148 Markdown links and 0 unresolved local links. These counts are a static EMS-0027 snapshot, not a guarantee that all runtime references or browser behaviors were traced.

The scanner distinguishes production runtime, package/operations entrypoints and automated tests. It follows configured static JS/JSX imports, literal dynamic imports and `require`, CSS/SCSS `@import`, configured test roots, direct `node` package scripts and workflow entrypoints. It does not trace every computed/runtime reference, generated path, framework convention, remote integration or browser behavior. The roadmap, source inventory, target architecture and docs index contained EMS-0026/EMS-0027 candidate-era status text. EMS-0029 reconciles those documents with the EMS-0028 receipt and the Compliance route move; the next candidate-generated reference audit will be the current static graph snapshot.

Preserve these manual findings:

- `backend/api-client.js` is imported by backend tests. `backend/migrate.js` is both an operational package-script entrypoint and a backend-test dependency. Neither is unused.
- `backend/scripts/dev_token.js` is a local-only development/testing JWT utility. Retain it pending a separate review; never run it in production or commit private keys.
- The canonical Units router at `backend/routes/units.routes.js` is a production route mounted by `backend/server.js` after `locationRoutes` and before `complianceRoutes`. It lists active units with live coordinates, assigned crew and attached fleet-vehicle status, and handles unit-status transitions/history/events/overrides.
- The canonical Units route imports `withTenant`, `requireAuth`, `broadcastUnitStatusChange`, and dispatch transition/audit helpers from sibling backend modules. Its prior flat path remains a compatibility re-export.
- Existing `backend/tests/dispatch-lifecycle.test.js` covers the unit status lifecycle, allowed/denied transitions, assignment races, event/history behavior, crew-only-own-unit restrictions, override restrictions and return-to-service crew requirements. `backend/tests/api-client.test.js` covers the `/units` response shape, including an empty crew array for an unstaffed unit. EMS-0027 adds a module-identity and server-registration-order test; it does not replace those functional tests.
- Backend integration tests use a disposable PostgreSQL 16 + PostGIS database and can drop/recreate `public`. Never point them at production, staging-with-data or another valuable database.
- The Compliance `/pcr-review` endpoint is a read-only GET guarded by `requireAuth` and `requireRole("qa_qi", "compliance_officer", "read_only_auditor")`. It reads through `withTenant(req.user.tenantId)` and calls `auditView` for the patient-care-record list. It does not approve or flag charts. EMS-0028 aggregates `pcr_completeness_check(p.pcr_id)` once per pending PCR with a `LEFT JOIN LATERAL`, preserving the `passed`, `total` and `failed` response fields. This query optimization does not change authorization, tenant context, audit behavior or route registration.
- The Compliance implementation now lives at `backend/routes/compliance.routes.js`; the old `backend/backend_routes_compliance.js` path is a one-line compatibility re-export. EMS-0029 changes only the module path and import. Its three endpoint contracts, PCR read-only reviewer roles, `withTenant` scope and `auditView` call remain unchanged.
- Compatibility aliases for Incidents, Fleet, Schedule, Units and Compliance are one-line re-exports, not duplicate business logic. Keep all aliases until manual dynamic/runtime-reference review and regression tests justify a separate checksum-verified deletion release.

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

The intended destination and route boundaries are in [`docs/architecture/TARGET_ARCHITECTURE.md`](docs/architecture/TARGET_ARCHITECTURE.md). `backend/routes/` contains canonical Incidents, Fleet, Schedule, Units and (after EMS-0029) Compliance modules. Other route domains remain at their current paths until reviewed individually.

- EMS-0021 published the cleaned documentation foundation and target architecture; EMS CI #82 passed on its exact apply commit.
- EMS-0022 added incident API regression coverage; hosted preflight and EMS CI #83 passed.
- EMS-0023 moved Incidents to `backend/routes/incidents.routes.js`; EMS CI #84 passed on exact apply commit `025bb848fbe19710df1484b1f3730025172b8ea1`.
- EMS-0024 moved Fleet to `backend/routes/fleet.routes.js`; EMS CI #85 passed on exact apply commit `0bc31890718825d5465cdc2c5fb5f4996c0fd9ae`.
- EMS-0025 added Schedule API regression coverage. The corrected fixture keeps login `users.user_id` distinct from generated `crew_members.crew_member_id`; hosted preflight and EMS CI #88 passed on exact apply commit `1db3832a162fae8f80326669e475488bfe0d5c6d`.
- EMS-0026 published the Schedule route migration to `backend/routes/schedule.routes.js`; candidate preflight and EMS CI #89 passed on exact apply commit `46fc4f4c4b11c178f472efd5d9687b341619f25b`.
- EMS-0027 published the Units route-path migration to `backend/routes/units.routes.js`, retaining the previous flat path as a compatibility re-export and preserving the server mount position. Its hosted candidate preflight passed backend/PostGIS, web tests and production build; the deployment receipt and 160-file/187-dependency static audit were published. Post-publication EMS CI on the exact EMS-0027 apply commit and Vercel/live version remain unverified. The visible EMS CI #89 belongs to EMS-0026.
- EMS-0028 optimizes the existing read-only Compliance PCR Review query using a lateral aggregate and adds a source-contract regression test. Its hosted receipt records successful backend/PostGIS tests, web tests and production build; source publication is verified. Post-publication EMS CI on the exact EMS-0028 commit, Vercel deployment, live `/api/version` and owner/browser acceptance remain unverified.
- EMS-0029 moves the unchanged Compliance router implementation into `backend/routes/compliance.routes.js`, preserves the legacy path as a one-line re-export, updates the server import without changing route registration order, adds module-identity/order regression coverage, updates the source-audit test/configuration to preserve EMS-0027 and generate an EMS-0029 candidate report for the new path, and reconciles the project maps, source inventory, target architecture, roadmap and docs index. No endpoint, SQL, role, tenant, audit or schema behavior changes; no database migration.

## 5. Known technical debt and deferred decisions

- Compatibility aliases remain for Incidents, Fleet, Schedule, Units and (after EMS-0029 applies) Compliance. Do not remove any alias based solely on static scanner output; use a separate manual runtime-reference review and exact checksum-verified deletion declaration.
- `backend/scripts/dev_token.js` remains local-only pending separate review.
- Browser `localStorage` session storage, the unapproved final dispatch permission matrix, incomplete clinical encryption/key management and ePCR workflow gaps, audit anchoring/coverage, and lack of independent security/operational readiness review remain open. Do not represent EMS as ready for real patient/staff data.
- Keep future route migrations, frontend organization, database structures, permission changes, authentication, clinical workflow changes and realtime changes separate from the EMS-0029 Compliance path-only migration.

## 6. Verification and delivery evidence

Record only commands actually executed and observed results. Keep these gates separate:

1. Local package construction and archive/manifest/hash checks.
2. Protocol v3 candidate preflight: backend PostgreSQL 16 + PostGIS suite, web tests and production build.
3. Source publication and deployment receipt.
4. Post-publication EMS CI on the exact apply commit.
5. Vercel deployment and live `/api/version` confirmation.
6. Owner/browser acceptance on desktop and phone.

EMS-0027 receipt and static audit remain immutable published evidence. EMS-0028 source publication is verified by `releases/EMS-0028/deployment-receipt.json`; the receipt records hosted backend/PostgreSQL 16 + PostGIS tests, web tests and production build passed, and the registry records the release as applied. The visible EMS CI #89 is on EMS-0026 commit `46fc4f4c4b11c178f472efd5d9687b341619f25b`, not the EMS-0028 apply commit `cd03753d992c2f83447d6e1e76c64e905a53c9dd`. The only visible production deployment run is December 8, before EMS-0028; live `/api/version` was not independently retrievable. Owner/browser acceptance remains unreported. EMS-0028 local preparation passed `node --check backend_routes_compliance.js` and the focused three-test Compliance PCR contract suite; this is source-contract coverage, not PostgreSQL query execution. EMS-0029 local checks on Node v22.16.0: `node --check` passed for `backend/routes/compliance.routes.js`, the compatibility re-export, `backend/server.js` and `backend/tests/compliance-router-module-location.test.js`. The existing `node --test backend/tests/compliance-pcr-review-contract.test.js` suite passed all 3 tests after its fixture path was updated to the canonical module. Static source assertions for the canonical imports, compatibility re-export, unchanged route order, Compliance role/tenant/audit contract, project-map additions and docs paths passed. The new import-based module-location test and full entrypoint-audit integration test could not execute in this isolated workspace because Express and the repository scanner module are not installed in this partial source workspace; they remain hosted candidate-preflight tests. Full repository map/reference scripts, PostgreSQL 16 + PostGIS suite, web tests/build, candidate preflight, source publication, exact-commit CI, Vercel/live version and owner/browser acceptance remain future gates.

## 7. Reproducible project checks

From the repository root, run the Compliance migration checks and repository-wide checks:

```bash
node --check backend/routes/compliance.routes.js
node --check backend/backend_routes_compliance.js
node --check backend/server.js
node --test backend/tests/compliance-pcr-review-contract.test.js
node --test backend/tests/compliance-router-module-location.test.js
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

After EMS-0029 is uploaded, verify the Protocol v3 candidate preflight, including backend PostgreSQL 16 + PostGIS tests, the full web test suite and production build. Confirm the generated reference audit reports no unresolved imports or broken local links, then verify source publication and post-publication EMS CI on the exact EMS-0029 apply commit. Independently verify Vercel deployment and live `/api/version`. Confirm `/certifications`, `/vehicles` and `/pcr-review` retain their existing response/authorization contracts; preserve the PCR reviewer gate, tenant context, read-only behavior and audit event. Perform owner/browser acceptance on desktop and phone.
Separately close the outstanding EMS-0028/EMS-0029 exact-commit CI and production deployment evidence before claiming those releases are live. Next structural work should be chosen from the refreshed candidate dependency graph, one domain at a time.

<!-- EMS-HANDOFF-RECONCILIATION:START -->
### HANDOFF merge reconciliation (automatically maintained)

Release **EMS-0029** merged cleanly with the current `main` handoff. The updater strips and regenerates the machine metadata marker separately from human text.
<!-- EMS-HANDOFF-RECONCILIATION:END -->
