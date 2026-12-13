# EMS Project Map
The architecture contract is [`docs/architecture/TARGET_ARCHITECTURE.md`](docs/architecture/TARGET_ARCHITECTURE.md); the detailed source wiring is [`docs/architecture/SOURCE_INVENTORY.md`](docs/architecture/SOURCE_INVENTORY.md). The applied EMS-0050 source baseline is `a458ce5b113ad46084affcf9c8ffd232772680e1` (sequence 50, HANDOFF revision 50, backend build 21). Its receipt records successful candidate backend/PostgreSQL 16 + PostGIS tests, all web tests and production build, with no database migration. Post-publication CI on the exact EMS-0050 apply commit, Vercel Production and live `/api/version` remain separate verification gates.

EMS-0051 is a candidate delta for tenant-specific AWS KMS envelope encryption. It adds a server-side KMS client, immutable customer-managed key ARN binding, IT-admin-only tenant provisioning, forced-RLS wrapped key-version storage, runtime privilege restrictions, fail-closed KMS recovery and bounded KMS-aware key rotation. It preserves the EMS-0048 AES-GCM/HKDF ciphertext contract and finalized-PCR trigger. The KMS API adapter currently supports static server-side AWS credentials only; workload identity, escrow, real AWS account smoke testing and verified backup/restore are not included. EMS-0051 requires a separately approved database migration after candidate tests. EMS-0031 remains an immutable historical source audit, not a current scan. EMS is not approved for real patient information or live clinical use.
## 1. Repository at a glance
| Location | Owns | Do not use it for |
|---|---|---|
| `backend/` | Express API, database access, auth, domain routes, migrations and backend tests. | Browser UI or release history. |
| `web/` | React/Vite app, consoles, shared components, styles and browser tests. | Authorization decisions or tenant enforcement. |
| `docs/` | Product, architecture, features, decisions, operations, quality, roadmap and history. | Source implementation. |
| `scripts/` | Repository checks, project-map validation and static reference auditing. | Application request handling. |
| `.github/workflows/` | Protected Protocol v3 update and CI automation; `deploy-release.yml` is an abandoned/dormant historical-version selector. | Application source files; historical or company-specific version selection. |
| `uploads/` | One pending Protocol v3 ZIP inbox. | Permanent release archive storage. |
| `releases/EMS-####/` | Manifest, changelog, deployment receipt and narrowly justified backups. | Duplicate runnable application versions. |
## 2. Root files and authority
| File | Owns |
|---|---|
| `README.md` | Human introduction and navigation. |
| `AGENTS.md` | Permanent AI engineering, safety and release instructions. |
| `HANDOFF.md` | Current verified project state, evidence, risks and next action. |
| `version.json` | Sole application version: release ID, sequence and backend build marker; the one version used by every company on the shared deployment. |
| `.ems-project.json` | Protocol v3 release/HANDOFF registry; not a second app-version authority. |
| `PROJECT_MAP.md` | Human-readable source navigation. |
| `project-map.json` | Machine-readable critical paths and feature relationships. |
| `DEPLOYMENT.md` | Technical Vercel, CI, database and deployment configuration. |
| `vercel.json` | Vercel routing/build configuration. |
## 3. Backend: start at `backend/server.js`
`server.js` imports and mounts 16 routers under `/api`. See the detailed table in [`SOURCE_INVENTORY.md`](docs/architecture/SOURCE_INVENTORY.md#2-backend-startup-and-route-registration).
| Area | Primary files |
|---|---|
| Application bootstrap and routing | `backend/server.js` |
| Authentication and MFA | `backend/backend_auth.js`, `backend/backend_mfa.js`, `backend/backend_routes_auth.js` |
| Platform administration | `backend/backend_routes_platform.js`; `backend/platform_release_manager.js` is a legacy/dormant Release Manager integration, not an application-version authority. |
| Incidents, calls and mutual aid | `backend/routes/incidents.routes.js`, `backend/backend_dispatch.js`; `backend/backend_routes_example.js` is a one-line compatibility re-export only. EMS-0023 moved the implementation and kept the established API/mount contract. |
| Agency people/admin and units | `backend/backend_routes_admin.js`, `backend/routes/units.routes.js` (canonical after EMS-0027); `backend/backend_routes_units.js` remains a compatibility re-export. |
| Scheduling and fleet | `backend/routes/schedule.routes.js` (`backend/backend_routes_schedule.js` is a compatibility re-export), `backend/routes/fleet.routes.js` (`backend/backend_routes_fleet.js` is a compatibility re-export). |
| Inspections | `backend/routes/inspections.routes.js` (canonical after EMS-0031); `backend/backend_routes_inspections.js` remains a compatibility re-export. |
| Facilities and location | `backend/routes/facilities.routes.js` (canonical after EMS-0030); `backend/backend_routes_facilities.js` remains a compatibility re-export; `backend/backend_routes_location.js`, `backend/backend_geocode.js` |
| Clinical charting and QA | `backend/backend_routes_pcr.js`, `backend/backend_routes_pcr_detail.js`, `backend/backend_routes_qa.js`, `backend/backend_pcr_access.js`, `backend/backend_pcr_crypto.js`, `backend/backend_pcr_key_provider.js`, `backend/backend_pcr_key_rotation.js`, `backend/backend_aws_kms.js`, `backend/backend_pcr_kms.js`; EMS-0048 encrypted clinical-detail upgrade: `backend/scripts/upgrade_pcr_clinical.js`; EMS-0051 candidate KMS upgrade: `backend/scripts/upgrade_pcr_kms.js`, invoked by `backend/migrate.js` and `backend/scripts/run_upgrade.js`. |
| Compliance, reporting and audit | `backend/routes/compliance.routes.js` (canonical after EMS-0029); `backend/backend_routes_compliance.js` remains a compatibility re-export; Reports remain at `backend/backend_routes_reports.js` and `web/src/consoles/reports_console.jsx`; Report Studio engine evaluation and the EMS-0035 candidate-only POC are documented in `docs/architecture/REPORTING_ENGINE_EVALUATION.md` and `experiments/nextreport-poc/`. |
| Shared data, audit and events | `backend/backend_db.js`, `backend/backend_audit.js` (view/change metadata helpers), `backend/backend_websocket.js` |
| Version and health visibility | `backend/backend_version.js` imports and validates root `version.json`; `backend/server.js` serves `/version` from `publicEmsVersion()` and `/health` from `EMS_VERSION.backendBuild`, so both expose the same backend build marker. |
Repository integrity commands:
- `node scripts/check-project-map.mjs` — validates the declared map paths exist.
- `node scripts/check-repository-references.mjs` — resolves literal relative imports, lists candidate-path references and reports review-only reachability/Markdown findings. EMS-0031 is the latest historical generated application-source audit; it predates EMS-0048/0049/0050 and must not be presented as a current whole-repository source scan.
- EMS-0048 publishes the encrypted PCR clinical-details foundation, its schema and security tests. Exact apply commit: `09fd14c7ff8ea545c9fe8d6de7fa1da3b1f806bc`; EMS CI #139 passed on that commit.
- EMS-0049 was the applied documentation reconciliation at `98b2c515ba2c8f57c669fe3db09d4ce6a686eaf0`; it has been superseded by EMS-0050.
- EMS-0050 is the applied source baseline at `a458ce5b113ad46084affcf9c8ffd232772680e1`; see `releases/EMS-0050/deployment-receipt.json` for candidate preflight evidence. Post-publication EMS CI, Vercel Production and live `/api/version` are separate checks.
- EMS-0051 candidate adds `backend/backend_aws_kms.js`, KMS-aware provider/crypto/rotation paths, tenant IT-admin endpoints and `backend/scripts/upgrade_pcr_kms.js`, plus integration/unit tests and a Clinical Keys console update. It declares `requires_database:true`; the hosted candidate suite and separate DDL approval are mandatory before publication.
Database setup and safety:
- `backend/migrate.js` applies ordered base migrations for a fresh database; order is load-bearing.
- `backend/scripts/upgrade.js` and its helpers are for an existing database.
- `backend/migrations/` contains SQL schema history; do not casually rewrite or reorder it.
- `backend/tests/` contains unit/integration tests. Database integration tests require a disposable PostgreSQL/PostGIS database.
## 4. Web: start at `web/src/main.jsx`
`web/index.html` loads `web/src/main.jsx`. The bootstrap imports the storage shim, base/theme styles, `App.jsx`, `EMSChromeEnhancements.jsx`, `DispatchReliability.jsx` and `dispatch_reliability.js`. `DispatchReliability.jsx` portals the live freshness indicator into the dispatch header controls and is covered by `web/src/__tests__/dispatch-reliability-layout.test.jsx`.
`App.jsx` owns the session-aware shell and registers 13 screens:
| Screen | File |
|---|---|
| Dispatch | `web/src/consoles/dispatch_console.jsx` |
| OPS | `web/src/consoles/ops_console.jsx` |
| Schedule | `web/src/consoles/schedule_console.jsx` |
| Field Unit | `web/src/consoles/field_unit_console.jsx` |
| ePCR charting | `web/src/consoles/epcr_charting.jsx` |
| Patient & Assessment | `web/src/consoles/pcr_clinical_console.jsx` — encrypted clinical-details workflow attached to the existing PCR |
| Clinical Keys (tenant IT admin only) | `web/src/consoles/pcr_key_management_console.jsx` |
| QA/QI | `web/src/consoles/qa_console.jsx` |
| Reports | `web/src/consoles/reports_console.jsx` |
| Audit Trail | `web/src/consoles/audit_console.jsx` |
| Compliance | `web/src/consoles/compliance_console.jsx` |
| Team | `web/src/consoles/team_console.jsx` |
| Platform | `web/src/consoles/platform_console.jsx` |
Shared UI and runtime helpers:
- `web/src/api.js` — shared API client.
- `web/src/consoles/call_form.jsx` — call form and shared CallDraftTray.
- `web/src/consoles/map_kit.jsx` — map/address interaction helpers.
- `web/src/components/ems_version.jsx` — company/platform version presentation.
- `web/src/components/release_manager.jsx` — legacy/dormant Release Manager version-selection UI; do not use to select an application version.
- `web/src/appearance_preferences.js`, `index.css`, `appearance.css`, `appearance_light_fixes.css` — theme settings and styles. All three stylesheets are active; do not delete the supplemental Light stylesheet without visual regression evidence.
- `web/src/EMSChromeEnhancements.jsx` — active application-shell enhancements.
- `web/src/DispatchReliability.jsx` plus `web/src/dispatch_reliability.js` — active reliability UI and installer/service. They are separate roles despite similar names.
- `web/src/__tests__/` — Vitest/React Testing Library regression tests.
- `web/vite.config.js` — Vite and Vitest configuration.
## 5. Documentation: one purpose per file
Start with [`docs/README.md`](docs/README.md).
| Document | Owns |
|---|---|
| `docs/product/PRODUCT_OVERVIEW.md` | Product purpose, user groups, scope and readiness boundary. |
| `docs/product/COMPETITIVE_CAPABILITY_ROADMAP.md` | Competitive target workflows and acceptance standards; it is a target, not a claim that capabilities are implemented. |
| `docs/product/PCR_CLINICAL_RECORD_FOUNDATION.md` | EMS-0048 encrypted clinical-details design, API, limits and readiness gates, including EMS-0050/0051 key lifecycle integrations. |
| `docs/product/PCR_CLINICAL_KEY_ROTATION.md` | EMS-0050/0051 key-provider boundary, bounded rotation, finalization and retirement rules. |
| `docs/product/PCR_CLINICAL_KMS.md` | EMS-0051 candidate AWS KMS adapter, tenant key-reference, envelope schema, access controls, operational prerequisites and acceptance gates. |
| `docs/architecture/SYSTEM_OVERVIEW.md` | System layers and data flow. |
| `docs/architecture/INVARIANTS.md` | Non-negotiable architecture, tenant, privacy, reporting-data and release rules. |
| `docs/architecture/TARGET_ARCHITECTURE.md` | Proposed final directory structure, module ownership, migration gates and release boundaries. |
| `docs/architecture/FLEET_ROUTER_MIGRATION_REVIEW.md` | Completed EMS-0024 Fleet router path migration and compatibility-alias review. |
| `docs/architecture/SCHEDULE_ROUTER_MIGRATION_REVIEW.md` | Completed EMS-0025 Schedule API regression gate and EMS-0026 Schedule route migration; EMS CI #89 passed on the exact EMS-0026 apply commit. |
| `docs/architecture/UNITS_ROUTER_MIGRATION_REVIEW.md` | Completed EMS-0027 Units route migration, lifecycle coverage and alias/mount-order contract. |
| `docs/architecture/COMPLIANCE_ROUTER_MIGRATION_REVIEW.md` | Completed EMS-0029 Compliance path migration, endpoints, read-only PCR Review security contract and compatibility-alias gate. |
| `docs/architecture/FACILITIES_ROUTER_MIGRATION_REVIEW.md` | EMS-0030 Facilities path migration, existing endpoint contract, tenant scope, write-role gates and compatibility-alias checks. |
| `docs/architecture/INSPECTIONS_ROUTER_MIGRATION_REVIEW.md` | EMS-0031 Inspections path migration, existing endpoint/role/tenant contracts and compatibility-alias checks. |
| `docs/architecture/SOURCE_INVENTORY.md` | Historical detailed entrypoints, route/console wiring, ownership and naming candidates, supplemented by later release notes. |
| `docs/architecture/REPORTING_ENGINE_EVALUATION.md` | NextReport candidate evidence, EMS-0035 hosted POC mechanics, acceptance gates, data/security boundaries and mandatory fallback decision. |
| `docs/architecture/DISPATCH_RELIABILITY_LAYOUT_REVIEW.md` | EMS-0036 Dispatch status placement, React portal target and web regression contract. |
| `experiments/nextreport-poc/` | Pinned candidate-only runner, invented report/data fixtures and POC instructions. The backend test script invokes the runner only in the exact EMS-0035 upload preflight after standard backend tests; local and post-publication runs skip it, and it never enters the production runtime. |
| `docs/architecture/ENTRYPOINT_AUDIT_MODEL.md` | Production, operations and test root definitions and audit limitations. |
| `docs/architecture/REFERENCE_AUDIT.md` | Commands and interpretation of the automated static reference scanner. |
| `docs/architecture/audits/` | Generated, version-specific audit evidence; each report is tied to its release candidate. |
| `docs/decisions/` | Accepted technical decisions and rationale. |
| `docs/features/` | Feature workflows and acceptance requirements. |
| `docs/operations/OWNER_GUIDE.md` | Phone-friendly one-ZIP procedure. |
| `docs/operations/UPDATE_PROCESS.md` | Short pointer to canonical operational instructions. |
| `docs/quality/TESTING_AND_ACCEPTANCE.md` | Reproducible checks and test safety. |
| `docs/roadmap/ROADMAP.md` | Priorities and closure evidence. |
| `docs/history/` | Retired historical material; not current operating instructions. |
## 6. Protected workflows
| Workflow | Responsibility |
|---|---|
| `.github/workflows/update-and-setup.yml` | Protocol v3 ZIP validation, candidate tests/build and source publication. |
| `.github/workflows/ci.yml` | Backend/PostgreSQL/PostGIS tests and web tests/build. |
| `.github/workflows/deploy-release.yml` | Legacy/dormant historical-version deployment selector. It is not used for normal releases and must not be manually run to choose a version. |
Never include workflow files in an ordinary update ZIP. Protected workflow changes are separate, minimal companion changes.
## 7. Before renaming or removing anything
1. Verify current `main` SHA and read complete target files at that SHA.
2. Trace static imports, dynamic imports, runtime string references, tests, package scripts, workflows, SQL comments and Markdown links.
3. Update imports, tests, scripts, docs and both maps atomically when a source path changes.
4. Run `node scripts/check-project-map.mjs` and relevant backend/web tests.
5. Do not classify an unreferenced file as unused until the whole repository and runtime behavior have been reviewed.
EMS-0020 remains the historical expanded audit; EMS-0023 is post-Incidents; EMS-0024 is post-Fleet; EMS-0025 is the pre-Schedule migration regression snapshot; EMS-0026 is post-Schedule; EMS-0027 is the published post-Units static audit. EMS-0028 is applied at source commit `cd03753d992c2f83447d6e1e76c64e905a53c9dd`; its hosted preflight passed, but exact-commit post-publication CI and production deployment remain unverified.
EMS-0023 moved Incidents, EMS-0024 Fleet, EMS-0026 Schedule and EMS-0027 Units to canonical `backend/routes/` modules. EMS-0029 moves Compliance to `backend/routes/compliance.routes.js` and keeps the old path as a one-line compatibility re-export. Static reachability is evidence for human review, not authority to delete files; retain every alias until separate runtime review and checksum-verified deletion.
