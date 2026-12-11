<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0042","release_sequence":42,"revision":42} -->
# EMS Handoff — Current Project State

This is the concise operating snapshot. Follow [`AGENTS.md`](AGENTS.md), [`PROJECT_MAP.md`](PROJECT_MAP.md), [`docs/README.md`](docs/README.md), and [`docs/architecture/INVARIANTS.md`](docs/architecture/INVARIANTS.md) before changing source.
## 0.1 Verify public source and `main` HEAD

Resolve and record the full 40-character `main` commit before every task or release.
1. Prefer `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main` or an equivalent Git fetch.
2. If Git transport is unavailable, open a cache-busted `https://github.com/n0nam3-bot/EMS/commit/main.patch?cachebust=<unique-value>` and use its first `From <40-character-SHA>` line. Verify the subject, date and parent. Do not infer HEAD from a cached branch page or an upload commit.
3. Read the complete SHA-pinned `HANDOFF.md`, `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, `docs/architecture/SOURCE_INVENTORY.md`, `version.json`, `.ems-project.json`, latest deployment receipt, latest release audit and `.github/workflows/update-and-setup.yml`.
4. Reconcile the immutable commit, version, registry, receipt and post-publication CI. Candidate preflight, post-publication CI, Vercel deployment and live `/api/version` are separate evidence.
5. If evidence disagrees, stop and resolve it against immutable commit-pinned files. Never prepare from an ambiguous baseline.
## 1. EMS-0041 applied source state and EMS-0042 map-key marker/collapse correction
| Item | Verified state / evidence |
|---|---|
| Repository | [`n0nam3-bot/EMS`](https://github.com/n0nam3-bot/EMS), branch `main` |
| Verified `main` HEAD / current upload commit | `c6545477a91fee4417dedc1344fdb06e4d30ddd0` — “Add files via upload” for the rejected EMS-0042 candidate; its parent is the applied EMS-0041 source commit below. This upload commit does not change application source or release sequence. |
| Applied application version | **EMS-0041** · sequence 41 · backend build marker 20. Root `version.json` remains the sole application-version authority for the shared deployment. |
| EMS-0041 package / receipt | `releases/EMS-0041/deployment-receipt.json`; archive SHA-256 `b425e2f730b0c685e7a9d4c337dd97cf592024984ef5091c17d94aea037e6c39`; state `applied`; `requires_database:false`. |
| EMS-0041 candidate preflight | Receipt/run `48708809829` records backend/PostgreSQL 16 + PostGIS tests, all web tests and production build passed. This is candidate-preflight evidence. |
| Post-publication EMS CI | Not independently verified on the exact EMS-0041 apply commit in this review. Candidate preflight is not post-publication CI. |
| Latest application-source static audit | [`docs/architecture/audits/EMS-0031-reference-audit.md`](docs/architecture/audits/EMS-0031-reference-audit.md) remains a historical EMS-0031 snapshot; it is not a fresh EMS-0041 inventory. |
| Vercel / live `/api/version` | Not independently verified after EMS-0041. Candidate preflight, post-publication CI, Vercel deployment and live `/api/version` are separate evidence gates. |
| R18 staffing state | EMS-0038 adds UI regression coverage for OPS-managed unit/seat/vehicle details and employee-level driving eligibility. Owner visual review of the expanded Team personnel panel on a phone remains open. |
| R17 theme state | EMS-0039/0040/0041 cover theme tokens, map-key surfaces and shared dimensions. Owner review identified two EMS-0041 regressions: marker swatches stretched because both row spans were made flexible, and the fixed-width wrapper inherited the generic Light-mode white background, leaving a bar when the key was hidden. The first EMS-0042 candidate was stopped before migration because one test searched raw CSS text and mistook a comment for an active selector (147 of 148 web tests passed). This replacement changes the contract test to inspect parsed PostCSS rule selectors, preserving the intended guard without comment false positives. Browser acceptance remains open. |
| HANDOFF base for EMS-0042 | Exact EMS-0041 revision 41, embedded as `.ems-handoff-base.md` with SHA-256 recorded in the manifest. Use normal `git-three-way`; do not use a cleanup replacement or create a redundant HANDOFF backup. |
| EMS-0042 target | Sequence 42 · HANDOFF revision 42 · backend build remains 20 · keep the first marker span fixed-size (`flex: 0 0 auto`) and apply flexible sizing only to the final text span; explicitly keep the fixed-width `.ems-map-legend` wrapper transparent, borderless and shadowless in both website themes so the collapsed state leaves no white strip. Preserve the 276 px responsive wrapper, themed card and toggle, icon dimensions, labels, colors, map tile styles and all dispatch behavior. No data, database, permission, role or workflow changes · `requires_database:false`. |

EMS-0041's apply commit `9487fa8c327a0337932d8fe12a95854cfc0fb32d` is the immutable source base for EMS-0042. Its parent/upload commit is `1c22e08bff19aeae6ebbdf8a0cae771f1cd75615`; do not use the parent as the package base. Protocol v3 derives ordinary target-file base hashes from this full commit; do not manually copy ordinary-file `base_sha256` values.

The current source imports `appearance.css` after `index.css`, then `appearance_light_fixes.css` after the base appearance rules. EMS-0039 added source-contract regression tests for those existing rules and a reproducible visual acceptance checklist; it did not change runtime CSS. The owner then reported that the map key lacked its dark translucent card in website Dark mode and appeared fully opaque white in website Light mode. Source inspection confirmed the legend panel had Light-only overrides and a later solid-white declaration, while the Dark theme had a background token but no equivalent final panel rule. EMS-0040 adds `map_legend_theme_fix.css` after both existing appearance stylesheets so the card surface is explicitly theme-scoped and consistent over standard and dark map tiles.

The R17 manual visual gate remains open for Team, OPS, Schedule, map keys/legends, date/time pickers, selected states and dialogs in both themes on desktop and phone. EMS-0040 addresses map-key surface colors and EMS-0041 makes the expanded key geometry shared at a 276 px responsive target. Owner feedback then exposed two EMS-0041 regressions: the CSS rule flexed both marker and label spans, distorting marker shapes; and the broad legacy Light-mode selector painted the now-fixed-width `.ems-map-legend` wrapper white even when the panel was collapsed. EMS-0042 assigns flex growth only to the label span and explicitly resets the wrapper to a transparent, borderless, shadowless surface after the legacy stylesheet. The panel and collapsed toggle retain their own theme-specific surfaces. Browser rendering over Standard/Dark map tiles still requires owner acceptance. The R18 owner visual review of the expanded Team personnel panel on a phone also remains open. Record actual browser/device observations before marking either acceptance gate complete.
## 2. Audit baseline and manual findings

The competitive capability target and staged acceptance model are maintained separately in [`docs/product/COMPETITIVE_CAPABILITY_ROADMAP.md`](docs/product/COMPETITIVE_CAPABILITY_ROADMAP.md); it is a forward-looking product plan, not evidence that those capabilities are complete.
The latest published static audit is [`docs/architecture/audits/EMS-0031-reference-audit.md`](docs/architecture/audits/EMS-0031-reference-audit.md), generated from the exact EMS-0031 candidate tree during hosted preflight. It reports 173 files, 101 source modules, 104 dependency files, 196 resolved static relative dependencies, 0 unresolved imports, 157 Markdown links and 0 unresolved local Markdown links.
These are static EMS-0031 snapshot counts, not a guarantee that every computed/runtime reference or browser behavior was traced.
The scanner distinguishes production runtime, package/operations entrypoints and automated tests. It follows configured static JS/JSX imports, literal dynamic imports and `require`, CSS/SCSS `@import`, configured test roots, direct `node` package scripts and workflow entrypoints. It does not trace every computed/runtime reference, generated path, framework convention, remote integration or browser behavior.
EMS-0029 reconciled the roadmap, source inventory, target architecture and docs index with the Compliance route migration; EMS-0030 updated those records for Facilities; EMS-0031 completed the Inspections path migration and published the matching static audit. EMS-0032 reconciled current-state documentation and release metadata; it did not change application code.
EMS-0033 clarifies the single-main-version policy and marks the historical manual version selector as abandoned/dormant without changing workflows or application behavior. EMS-0034 records the gated NextReport candidate decision.
EMS-0035 adds a candidate-only proof-of-concept runner under `experiments/nextreport-poc/` and a guarded `test:nextreport-poc` script in `backend/package.json`; it runs only after the full backend suite during the EMS-0035 upload candidate preflight and does not add an EMS runtime dependency or change production behavior.
EMS-0036 moves the Dispatch freshness indicator from a fixed viewport overlay into the Dispatch header controls using a React portal; it adds focused web regression tests and no backend/data/permission changes.
Preserve these manual findings:
- `backend/api-client.js` is imported by backend tests. `backend/migrate.js` is both an operational package-script entrypoint and a backend-test dependency. Neither is unused.
- `backend/scripts/dev_token.js` is a local-only development/testing JWT utility. Retain it pending a separate review; never run it in production or commit private keys.
- The canonical Units router at `backend/routes/units.routes.js` is a production route mounted by `backend/server.js` after `locationRoutes` and before `complianceRoutes`. It lists active units with live coordinates, assigned crew and attached fleet-vehicle status, and handles unit-status transitions/history/events/overrides.
- The canonical Units route imports `withTenant`, `requireAuth`, `broadcastUnitStatusChange`, and dispatch transition/audit helpers from sibling backend modules. Its prior flat path remains a compatibility re-export.
- Existing `backend/tests/dispatch-lifecycle.test.js` covers the unit status lifecycle, allowed/denied transitions, assignment races, event/history behavior, crew-only-own-unit restrictions, override restrictions and return-to-service crew requirements. `backend/tests/api-client.test.js` covers the `/units` response shape, including an empty crew array for an unstaffed unit. EMS-0027 adds a module-identity and server-registration-order test; it does not replace those functional tests.
- Backend integration tests use a disposable PostgreSQL 16 + PostGIS database and can drop/recreate `public`. Never point them at production, staging-with-data or another valuable database.
- The Compliance `/pcr-review` endpoint is a read-only GET guarded by `requireAuth` and `requireRole("qa_qi", "compliance_officer", "read_only_auditor")`. It reads through `withTenant(req.user.tenantId)` and calls `auditView` for the patient-care-record list. It does not approve or flag charts. EMS-0028 aggregates `pcr_completeness_check(p.pcr_id)` once per pending PCR with a `LEFT JOIN LATERAL`, preserving the `passed`, `total` and `failed` response fields.
This query optimization does not change authorization, tenant context, audit behavior or route registration.
- The Compliance implementation now lives at `backend/routes/compliance.routes.js`; the old `backend/backend_routes_compliance.js` path is a one-line compatibility re-export. EMS-0029 changes only the module path and import. Its three endpoint contracts, PCR read-only reviewer roles, `withTenant` scope and `auditView` call remain unchanged.
- The Facilities router provides authenticated tenant-scoped facility reads and supervisor/IT-admin create/update operations. Preserve `withTenant(req.user.tenantId)` on every facilities database access, the `FACILITY_TYPES` contract, active/all filtering and bounded pagination, geocoding behavior, coordinate handling, duplicate conflict/404 responses and existing response fields. EMS-0030 changes only the module path and retains the prior path as a compatibility re-export.
- The Inspections router exposes authenticated checklist and unit-check status reads, supervisor/IT-admin checklist editing/import and periodic vehicle inspections, and current-crew/clinical-role-gated vehicle/BLS/ALS checks. Preserve `router.use(requireAuth)`, `ADMIN = requireRole("supervisor", "it_admin")`, all existing unit/driver/clinical checks, every `withTenant(req.user.tenantId)` boundary, SQL, table writes and response fields.
EMS-0031 changes only the module path; its mount remains after QA and before Facilities.
- Compatibility aliases for Incidents, Fleet, Schedule, Units and Compliance are one-line re-exports, not duplicate business logic. EMS-0030 added Facilities to that set; EMS-0031 adds Inspections. Keep all aliases until manual dynamic/runtime-reference review and regression tests justify a separate checksum-verified deletion release.
## 3. Architecture and safety invariants
- Maintain one active application tree. `backend/` and `web/` are the application roots; `releases/` stores manifests, receipts, audit evidence and narrowly justified backups; `uploads/` is the single pending ZIP inbox.
- Keep `backend/server.js` and `web/src/main.jsx` as stable composition roots while modules are migrated behind them incrementally.
- PostgreSQL remains authoritative for agency data. Preserve restricted runtime roles, row-level security, server-derived tenant/user context, MFA/session controls, audit integrity, immutable incident history and mutual-aid privacy.
- Never trust client-supplied tenant or user IDs as authorization context. Frontend visibility is not authorization.
- Do not change dispatch permissions, clinical access, authentication, account lifecycle or tenant isolation under unrelated structural work. Permission changes remain deferred.
- Routine structure and documentation releases declare `requires_database:false`. DDL requires explicit manifest declaration, disposable upgrade testing and separate owner approval.
- Preserve unit status transition rules, row locking, tenant-scoped `withTenant`, crew-only-own-unit checks, supervisor/dispatcher override checks, reason validation, status history, incident events and metadata-only status broadcasts.
- Preserve the R18 staffing boundary: driver eligibility is an employee-level `can_drive` qualification; current unit/seat/vehicle assignment is managed in OPS and displayed read-only in Team. The API remains authoritative for eligible-driver checks, one-driver-per-unit rules and current/future scheduled-driver protection. Never use frontend state as an authorization decision.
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
- EMS-0029 moved the unchanged Compliance router implementation into `backend/routes/compliance.routes.js`, preserved the legacy path as a one-line re-export, and retained server mount order. Its corrected hosted preflight passed, and the generated audit reports 165 files, 190 resolved relative dependencies and no unresolved imports/local links.
The owner-supplied manual EMS CI #98 log checked out `abb608d1389719f804b8ed8af7a28c0af2434e69` (the EMS-0029 apply commit and EMS-0030 package base): 126/126 backend tests, 120 web tests across 7 files and production build passed. Because the event was `workflow_dispatch`, this proves those tests passed on the EMS-0029 source, not that an automatic `workflow_run` started after EMS-0030 publication or that EMS-0030 itself was tested.
- EMS-0030 moved the existing Facilities router implementation into `backend/routes/facilities.routes.js`, retained the former path as a self-identifying compatibility re-export, and preserved the mount after Inspections and before Schedule. It was applied at `e6ef32c93827c65a7465ac4358dbf81fc43b6b8d`; its receipt records successful backend/PostgreSQL 16 + PostGIS, web-test and production-build candidate preflight.
The generated EMS-0030 audit reports 169 files, 99 source modules, 193 resolved dependencies and no unresolved imports or local Markdown links. No endpoint, SQL, role, tenant, audit or schema behavior changed; no database migration.
- EMS-0031 moved the existing Inspections router to `backend/routes/inspections.routes.js`, retained `backend/backend_routes_inspections.js` as a compatibility re-export, and preserved QA → Inspections → Facilities → Schedule registration order. Its corrected package was based on `e6ef32c93827c65a7465ac4358dbf81fc43b6b8d`, applied at `1d3d4948cb667471fa0240bb6b199a8b07e63415`, and declared no database upgrade or endpoint/SQL/role/tenant/schema behavior change.
- EMS-0031 candidate preflight passed backend/PostgreSQL 16 + PostGIS tests, web tests and production build. Its generated static audit reports 173 files, 101 source modules, 104 dependency files, 196 resolved dependencies, 0 unresolved imports and 0 broken local Markdown links.
- EMS CI #101 passed on exact apply commit `1d3d4948cb667471fa0240bb6b199a8b07e63415` via the automatic `workflow_run` trigger. The run completed backend/PostgreSQL 16 + PostGIS tests and web tests/production build. This verifies post-publication CI, not Vercel deployment.
- Vercel deployment and live `/api/version` after EMS-0031 remain unverified and must be checked as a separate deployment gate.
- EMS-0032 and EMS-0033 are documentation/registry releases. EMS-0033 documented the one-shared-version rule and kept the abandoned historical version selector dormant.
- EMS-0034 recorded the gated NextReport Report Studio evaluation; it did not add a production reporting dependency.
- EMS-0035 added the isolated NextReport proof-of-concept runner and guarded candidate-only backend script. Its public workflow summary does not expose the detailed per-gate report; no adoption decision is authorized from a green upload alone.
- EMS-0036 moved the Dispatch freshness indicator from a fixed viewport overlay into the Dispatch header using a React portal and added focused layout regression tests. It changed no backend routes, database objects, roles or permissions. Its receipt records successful backend/PostGIS, web-test and production-build candidate preflight.
- EMS CI #110 was reported successful on the exact EMS-0036 apply commit `832d113e6750d20c195a044d9f253a6b950e1b72`; re-check the exact Actions run when using this fact for a later release.
- EMS-0037 added `docs/product/COMPETITIVE_CAPABILITY_ROADMAP.md` and advanced the operating handoff/version metadata. It changed no application runtime, database, permission or workflow files. Candidate preflight passed backend/PostgreSQL 16 + PostGIS tests, web tests and production build; Update and set up #114 / run `48698462471` applied it at `f62f490d27156186fd3085770c49738650736095`. Post-publication EMS CI and Vercel/live `/api/version` were not independently verified in this review.
- EMS-0038 added `web/src/__tests__/team-staffing-acceptance.test.jsx` for the existing R18 Team personnel and driver-eligibility workflow. It changed no runtime console, backend route, schema, role, permission or workflow. Candidate preflight passed backend/PostgreSQL 16 + PostGIS tests, all web tests and production build; the package was applied at `9a137bea323847c61233ae820775de9ef338090c`. Post-publication EMS CI and Vercel/live `/api/version` were not independently verified in this review.
- EMS-0039 adds `web/src/__tests__/appearance-theme-contract.test.js` and `docs/quality/R17_THEME_ACCEPTANCE.md`. The test statically parses CSS and verifies source-level theme tokens, selectors, form/map/date-time/modal overrides and contrast pairs; it is not a browser screenshot or native-picker test. No runtime CSS or appearance preference behavior changes.
## 5. Known technical debt and deferred decisions
- **Report engine candidate:** NextReport remains candidate-only, pinned to upstream commit `fb79bb5c9d4fd07548cf40ff43f49e4fa2517258`. EMS-0035 runs an isolated hosted POC with invented data during its upload candidate preflight. A successful automated run is not production approval; manual drag/drop, keyboard, accessibility, desktop/tablet/phone, licensing and operational gates remain. See [`docs/architecture/REPORTING_ENGINE_EVALUATION.md`](docs/architecture/REPORTING_ENGINE_EVALUATION.md).
Do not add a production dependency until every critical gate passes.
- If NextReport fails a critical gate, stop; evaluate another open-source engine or build an EMS-owned engine in a separate repository with independent tests/CI/versioning, then integrate through a stable package/API. Do not force a failed candidate into EMS.
- Report templates must never access PostgreSQL directly. Any future data explorer/SQL studio must use a server-side, tenant-scoped, read-only and permission-filtered data gateway; no arbitrary browser SQL, DDL, writes or script execution. Use invented data only.
- Compatibility aliases remain for Incidents, Fleet, Schedule, Units, Compliance, Facilities and Inspections (after EMS-0031 applies). Do not remove any alias based solely on static scanner output; use a separate manual runtime-reference review and exact checksum-verified deletion declaration.
- `backend/scripts/dev_token.js` remains local-only pending separate review.
- The former Platform Release Manager version selector and `.github/workflows/deploy-release.yml` are abandoned/dormant. Do not use them to select historical versions or deploy a per-company release. Their source and workflow remain in place pending a separate dependency/configuration review and an explicitly scoped retirement decision.
- The current production source is intended to be the one shared application version from `main`; the Vercel Git integration/production-branch setting is external configuration and has not been independently verified. Confirm the deployed source commit and live `/api/version` observationally; do not invoke the abandoned version selector.
- Browser `localStorage` session storage, the unapproved final dispatch permission matrix, incomplete clinical encryption/key management and ePCR workflow gaps, audit anchoring/coverage, and lack of independent security/operational readiness review remain open. Do not represent EMS as ready for real patient/staff data.
- R17 Light/Dark visual acceptance remains open after the source-level CSS fixes: Team, OPS, Schedule, map keys/legends, date/time controls, selected states and dialogs must be reviewed in both themes on desktop and phone. Native date/time picker popovers are browser/OS-rendered and require real-device observation. EMS-0039 adds automated stylesheet-contract coverage but does not close this manual gate.
- Appearance preference is stored per user identity in this browser; cross-device/server-synchronized appearance settings are not established by the current local preference implementation. Do not claim cross-device synchronization.
- Keep future route migrations, frontend organization, database structures, permission changes, authentication, clinical workflow changes and realtime changes isolated from one another. The automatic post-updater CI trigger is verified by EMS CI #101 on the exact EMS-0031 apply commit; do not reopen that workflow without a separate failure or requirement.
## 6. Verification and delivery evidence

Record only commands actually executed and observed results. Keep these gates separate. EMS-0039 adds a static CSS contract test and a manual R17 desktop/phone checklist; it does not change runtime styling and does not claim visual acceptance. Package preparation verifies the Protocol v3 manifest, exact EMS-0038 HANDOFF base/hash, payload hashes, exact archive membership and ZIP CRC. The hosted Protocol v3 candidate workflow remains responsible for running the full backend/PostGIS suite, all web tests and production build; no web-test result is claimed before that hosted preflight.

1. Local package construction and archive/manifest/hash checks.
2. Protocol v3 candidate preflight: backend PostgreSQL 16 + PostGIS suite, web tests and production build.
3. Source publication and deployment receipt.
4. Post-publication EMS CI on the exact apply commit.
5. Vercel deployment and live `/api/version` confirmation.
6. Owner/browser acceptance on desktop and phone.
EMS-0031 is applied at exact source commit `1d3d4948cb667471fa0240bb6b199a8b07e63415`. Its `releases/EMS-0031/deployment-receipt.json` records the corrected archive SHA-256 `d539782b4fe24cd55a61ddbca7b5394a5235cacdd488d3160ed49c6454118c8c`, source base `e6ef32c93827c65a7465ac4358dbf81fc43b6b8d`, no database upgrade, and successful candidate backend/PostgreSQL 16 + PostGIS tests, web tests and production build.
The generated EMS-0031 static audit reports 173 files, 101 source modules, 104 dependency files, 196 resolved static dependencies, 0 unresolved imports and 0 broken local Markdown links. EMS CI #101 ([run](https://github.com/n0nam3-bot/EMS/actions/runs/48452344238)) passed on the exact EMS-0031 apply commit through `workflow_run`, completing backend/PostGIS and web tests/build. Vercel deployment, live `/api/version` and owner/browser acceptance remain separate, unverified gates.
EMS-0032 is applied at exact source commit `5d63e497c1eb57731e0c5d4b1622bf390484790d`. Its receipt records archive SHA-256 `d999cfb059b2cd89e52815aba669cb1f63f4d649da325db846bfed706c83eb0a`, source base `1d3d4948cb667471fa0240bb6b199a8b07e63415`, no database upgrade, and successful candidate backend/PostgreSQL 16 + PostGIS tests, web tests and production build. Post-publication EMS CI for EMS-0032 has not been independently confirmed in this review.
Vercel Production deployment, the actual deployed source commit, live `/api/version` and owner/browser acceptance remain unverified.
EMS-0034 is applied at exact source commit `8b0be38eab8c0187b3d9a3d101936949ef9ecce9`. Its `releases/EMS-0034/deployment-receipt.json` records archive SHA-256 `d38d73e3b3647ce4b02752fec7d77cf8ff6fb24168c669904ab2bd932b130de2`, source base `45b5041e86ffacd7e3a6ff66764f428bbef6cb9a`, no database upgrade and successful backend/PostgreSQL 16 + PostGIS tests, web tests and production build. EMS-0034 changed documentation and release metadata only; no NextReport production dependency was added.
Post-publication EMS CI and live Vercel `/api/version` remain independently unverified.
EMS-0033 is applied at exact source commit `45b5041e86ffacd7e3a6ff66764f428bbef6cb9a` (parent `d7b5115b59d4b7b71d4cf175ab1829cdcab2a034`). Its `releases/EMS-0033/deployment-receipt.json` records archive SHA-256 `329632d0483c0b073da0d6754c4418967de726599fdfe5c858db6a73ceff8b84`, source base `5d63e497c1eb57731e0c5d4b1622bf390484790d`, no database upgrade and successful candidate backend/PostgreSQL 16 + PostGIS tests, web tests and production build.
Post-publication EMS CI, Vercel Production and live `/api/version` remain unverified in this review.
## 7. Reproducible project checks

From the repository root, run the Inspections migration checks and repository-wide checks:
```bash
node --check backend/routes/inspections.routes.js
node --check backend/backend_routes_inspections.js
node --check backend/server.js
node --test backend/tests/inspections-router-module-location.test.js
node --test backend/tests/repository-entrypoint-audit.test.js
npm --prefix backend run test:nextreport-poc  # safely skips except in the exact EMS-0035 upload candidate preflight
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
npm test -- src/__tests__/appearance-theme-contract.test.js
npm test -- src/__tests__/map-legend-theme.test.js
npm test -- src/__tests__/team-staffing-acceptance.test.jsx
npm test
npm run build
```
## 8. Mobile owner release procedure

For a normal release, upload exactly one schema-v3 ZIP named `EMS-####-<lowercase-title-slug>.zip` directly into `uploads/` using GitHub's web interface on a phone and commit to `main`. Do not extract it, upload inner files individually, use local Git, use a root `ems-update.zip` or manually click **Run workflow**. A normal `uploads/` commit triggers Protocol v3 automatically. Exactly one pending ZIP is allowed.
Never include `.github/workflows/` in an ordinary package. Never weaken base-commit ancestry, changed-target hashes, archive-membership, registry merge, HANDOFF or database-approval guards to force a release.
## 9. Product direction and next action
EMS is being developed as a connected end-to-end EMS operations platform intended to compete across the capability areas offered by ESO, ImageTrend and Traumasoft. The goal is complete workflows, operational reliability and safe data handling—not a larger menu of disconnected screens. The capability baseline, competitor evidence links, target workflows and acceptance gates are documented in [`docs/product/COMPETITIVE_CAPABILITY_ROADMAP.md`](docs/product/COMPETITIVE_CAPABILITY_ROADMAP.md).

EMS-0038 added automated UI regression coverage for the existing R18 staffing/driver-eligibility workflow. Unit, seat and vehicle assignment remain OPS-managed and read-only in Team; employee-level `can_drive` remains a separate qualification enforced by the API. The owner visual review of the expanded personnel detail panel on a phone is still pending.

EMS-0039 adds the R17 stylesheet contract test and a manual acceptance checklist. The current source already imports `appearance.css` before `appearance_light_fixes.css`, and the supplemental file includes selectors for dark inline surfaces in Team/OPS, form controls, date/time fields, selected/focus states, map legends and the settings dialog. The contract test protects those source-level rules and verifies selected text/surface pairs meet a 4.5:1 contrast threshold. It cannot prove computed browser styles, every console's visual appearance, keyboard behavior in the live app, or the browser/OS-owned native date/time picker UI.

EMS-0040 specifically corrects the map-key card surface: website Dark mode uses a translucent dark charcoal surface with light text and a subtle blur; website Light mode uses a slightly translucent white surface with dark text. The stylesheet is loaded after the previous appearance overrides so the later solid-white Light rule cannot undo the correction. It styles only the visible map legend/key panel and collapsed toggle (not their wrapper, which would stack translucency) without changing standard/dark map tiles, routes or vehicle markers. The new contract test verifies import order, both theme surface tokens, legend selectors, text colors and blur declarations. Complete actual browser review over both standard and dark map tile layers on desktop and phone before marking R17 visually accepted. Keep the remaining Team, OPS, Schedule, native date/time, selected-state and dialog checks open, as well as the R18 Team phone review. Report Studio remains gated by the actual NextReport POC report and manual designer acceptance. No production dependency or real patient/staff data is authorized by this increment.

EMS-0041 corrects the map-key's shrink-to-fit sizing. The wrapper now has a shared `min(276px, calc(100% - 16px))` width independent of theme and tile style; the panel fills the wrapper, and its long row labels are allowed to wrap. This makes the same browser/map viewport render the same panel width and line breaks in Light and Dark modes while retaining side gutters on narrow phones. The small screen captures provided with the request are different intrinsic widths (358 px and 277 px); those should not be treated as equal viewport measurements. The new regression test protects the shared width, panel fill, border-box sizing and shrinkable row labels. The exact live HANDOFF before replacement is preserved by the updater at `releases/EMS-0041/HANDOFF-BEFORE-CLEANUP.md`.

The Protocol v3 `uploads/` trigger remains the sole normal-release delivery path. Use invented/demo data only; EMS is not approved for real patient or staff information.


EMS-0040 is a focused no-DDL map-key appearance correction prepared from the EMS-0039 apply commit. The package adds `web/src/map_legend_theme_fix.css`, imports it last in `web/src/main.jsx`, and adds `web/src/__tests__/map-legend-theme.test.js`. It does not change map layers, tile styles, GIS data, route/vehicle markers, backend behavior, database schema, permissions, roles or workflows. The exact uploaded archive hash and hosted candidate results are recorded by the release receipt after publication; no candidate test result is claimed before that workflow runs.

EMS-0041 is a focused no-DDL map-key geometry correction prepared from the EMS-0040 apply commit. It updates only `web/src/map_legend_theme_fix.css` and `web/src/__tests__/map-legend-theme.test.js`, plus the root release metadata and HANDOFF. It does not change dispatch logic, map layers, map tiles, GIS data, routes, vehicle markers, backend behavior, database schema, permissions, roles or workflows. The updater's clean-replace-with-backup HANDOFF strategy preserves the exact pre-cleanup main document in the EMS-0041 release folder.

EMS-0042 is a focused no-DDL regression correction for the EMS-0041 map-key layout. In `web/src/map_legend_theme_fix.css`, the row marker (the first child span) is explicitly non-growing and the description (last child span) alone receives flexible sizing. The wrapper `.ems-map-legend` is explicitly transparent, borderless and shadowless in both website themes; this neutralizes the older Light-mode `[class*="map-legend"]` rule that had painted a 276 px white bar while the key was collapsed. The visible panel and collapsed toggle keep their intended theme-specific translucent surfaces and shared dimensions. No JSX, marker data/rendering, map tiles, route layers, dispatch logic, database, roles, permissions or workflows change. Added regression coverage protects the fixed swatches, flexible labels and transparent wrapper.

<!-- EMS-HANDOFF-RECONCILIATION:START -->
### HANDOFF merge reconciliation (automatically maintained)

Release **EMS-0042** merged cleanly with the current `main` handoff. The updater strips and regenerates the machine metadata marker separately from human text.
<!-- EMS-HANDOFF-RECONCILIATION:END -->
