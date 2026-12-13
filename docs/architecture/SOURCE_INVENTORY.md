# EMS Source Inventory and Dependency Guide
> **Current applied source state (verified against immutable main patch):** EMS-0050 is applied at `a458ce5b113ad46084affcf9c8ffd232772680e1` (sequence 50, HANDOFF revision 50, backend build 21).
Its receipt records successful candidate backend/PostgreSQL 16 + PostGIS tests, all web tests and production build; `requires_database:false`. Post-publication EMS CI on that exact commit, Vercel Production alignment and live `/api/version` remain separately unverified.
EMS-0048 added the encrypted clinical-details resource and migration; EMS-0050 added the environment-backed key-provider and bounded rotation. EMS-0051 is a **candidate only** for tenant-specific AWS KMS envelope encryption and its production migration has not run. The detailed wiring below retains its EMS-0018 snapshot and EMS-0031 audit history; it is not a current whole-repository source scan.

**Detailed wiring snapshot:** [`5cc0a82e2832fe3ee06fea71c79c9caaccc9cc5b`](https://github.com/n0nam3-bot/EMS/commit/5cc0a82e2832fe3ee06fea71c79c9caaccc9cc5b) — EMS-0018 apply commit (historical wiring only).

**Historical expanded dependency audit:** [`EMS-0020-reference-audit.md`](audits/EMS-0020-reference-audit.md), generated at EMS-0020 source commit `f38cfc51f3cc01fa68ad0ef85eb9916d51126cdf`. EMS-0023, EMS-0024, EMS-0025 and EMS-0026 reports are immutable release-specific migration snapshots.
**EMS-0031 remains the latest generated application-source audit:** it is a historical report, not a current source scan. Post-EMS-0031 source additions and route changes must be checked against the current `PROJECT_MAP.md` and immutable source before any path cleanup.
This document retains detailed route registration, browser entrypoint, console composition and shared-module ownership observed at EMS-0018. Its original route-path table is historical and must be interpreted with `PROJECT_MAP.md` and the newest release-specific audit. EMS-0030 moved Facilities to `backend/routes/facilities.routes.js` while retaining the former flat path as a compatibility re-export and preserving the server registration slot after Inspections and before Schedule.
EMS-0031 moved Inspections to `backend/routes/inspections.routes.js`, retaining the former flat path as a compatibility re-export and preserving the slot after QA and before Facilities. EMS-0023, EMS-0024, EMS-0026, EMS-0027, EMS-0029, EMS-0030 and EMS-0031 moved Incidents, Fleet, Schedule, Units, Compliance, Facilities and Inspections into `backend/routes/`. Former flat paths remain compatibility re-exports. No file is declared orphaned or safe to delete from static reachability alone.
## 0. Audit history and current route placement
The EMS-0020 historical report scanned 140 repository files and 84 source modules, resolved 169 static relative dependencies with zero unresolved imports, and checked 117 Markdown links with zero unresolved local links. It recorded 57 production-runtime reachable modules, 38 operations reachable modules and 73 test reachable modules. Those group counts overlap and are not unique file totals.
EMS-0023 is the historical post-Incidents audit; EMS-0024 is post-Fleet; EMS-0025 is the pre-Schedule regression snapshot; EMS-0026 is post-Schedule; EMS-0027 is the published post-Units audit. EMS-0028 adds the Compliance PCR Review query optimization and source-contract test; EMS-0029 moves Compliance to its canonical route path; EMS-0030 moves Facilities. Do not carry EMS-0020 or EMS-0023 counts forward as current.
Important manual-review results:
- `backend/api-client.js` is used by backend tests; `backend/migrate.js` is an operational `npm run migrate` entrypoint and is also imported by backend tests. Retain both.
- `backend/scripts/dev_token.js` is not in a configured graph; it is a development/testing-only JWT utility. Retain for now; never run in production or commit its private key.
- Unmatched `web/*.test.*`, `web/*.spec.*` and `web/**/*.spec.*` patterns currently match no files. The configured `web/**/*.test.*` pattern discovers the existing web tests. Recheck test discovery if the layout changes.
- Static analysis cannot prove absence of computed imports, runtime registration, shell-wrapper entrypoints, generated paths, remote integrations or browser-only behavior. See [`ENTRYPOINT_AUDIT_MODEL.md`](ENTRYPOINT_AUDIT_MODEL.md) and [`REFERENCE_AUDIT.md`](REFERENCE_AUDIT.md).
## 1. How the application starts
### Browser application
```text
web/index.html
  └── web/src/main.jsx
      ├── storage-shim.js
      ├── index.css
      ├── appearance.css
      ├── appearance_light_fixes.css
      ├── App.jsx
      │   ├── api.js
      │   ├── components/ems_version.jsx
      │   └── 11 user-facing consoles
      ├── EMSChromeEnhancements.jsx
      ├── DispatchReliability.jsx
      └── dispatch_reliability.js (installed before React mounts)
```
`web/src/main.jsx` is the React bootstrap. The shell/reliability helpers are imported there, not by `App.jsx`; checking only `App.jsx` would incorrectly suggest they are unused.
`App.jsx` is the session-aware application shell. It maps destinations to consoles. Its role map controls navigation visibility; the API and database remain the authorization boundary.
| Destination | Console module |
|---|---|
| Dispatch | `web/src/consoles/dispatch_console.jsx` |
| OPS | `web/src/consoles/ops_console.jsx` |
| Schedule | `web/src/consoles/schedule_console.jsx` |
| Field Unit | `web/src/consoles/field_unit_console.jsx` |
| ePCR | `web/src/consoles/epcr_charting.jsx` |
| QA/QI | `web/src/consoles/qa_console.jsx` |
| Reports | `web/src/consoles/reports_console.jsx` |
| Audit Trail | `web/src/consoles/audit_console.jsx` |
| Compliance | `web/src/consoles/compliance_console.jsx` |
| Team | `web/src/consoles/team_console.jsx` |
| Platform | `web/src/consoles/platform_console.jsx` |
Shared UI modules directly imported by `App.jsx` include `call_form.jsx` (CallDraftTray), `api.js` and `components/ems_version.jsx`. Dispatch's map/address helper is `consoles/map_kit.jsx`. Company and Platform version displays read the same `/api/version`. The legacy Release Manager component remains in source but is abandoned/dormant and is not an application-version authority or deployment path.
## 2. Backend startup and route registration
`backend/server.js` is the backend composition root. It creates the Express app, configures request timestamps and JSON handling, enforces database-isolation checks, attaches Socket.IO in non-Vercel environments, publishes `/version` and `/health` from the shared `backend/backend_version.js` / root `version.json` authority, then mounts the API routers under `/api`.
The following table documents the 16-router EMS-0018 source snapshot and is intentionally historical. Current route paths are reconciled in `PROJECT_MAP.md` and the release-specific audit. EMS-0023, EMS-0024, EMS-0026 and EMS-0027 established canonical Incident, Fleet, Schedule and Units paths.
EMS-0029 moved Compliance to `backend/routes/compliance.routes.js`, retaining its established registration position after Units and before PCR; EMS-0030 and EMS-0031 then moved Facilities and Inspections while preserving their registration slots.
| Route module | Responsibility recorded by source/docs |
|---|---|
| `backend_routes_auth.js` | Company sign-in, MFA setup/enable/verify, current-user context, password/session operations. |
| `backend_routes_platform.js` | Separate platform-administrator operations and company/account management. |
| Historical EMS-0018 path: `backend_routes_example.js` | **At the EMS-0018 snapshot this was the real incident/call lifecycle, unit-assignment and mutual-aid router—not an example or disposable file. EMS-0023 moved its implementation to `backend/routes/incidents.routes.js`; the old path is now only a compatibility re-export.** |
| `backend_routes_admin.js` | Company administration, personnel and staffing-related endpoints. |
| `backend_routes_qa.js` | QA/QI chart review actions. |
| `backend/routes/inspections.routes.js` (canonical after EMS-0031); `backend/backend_routes_inspections.js` (compatibility alias) | Vehicle, equipment and periodic vehicle-inspection operations. |
| `backend/routes/facilities.routes.js` (canonical after EMS-0030); `backend/backend_routes_facilities.js` (compatibility alias) | Saved agency facilities; the server keeps it after Inspections and before Schedule. |
| `backend/routes/schedule.routes.js` (canonical); `backend/backend_routes_schedule.js` (compatibility alias) | Shift and schedule operations; EMS-0026 moved the implementation, with the former path retained as a one-line re-export. |
| `backend/routes/fleet.routes.js` (`backend/backend_routes_fleet.js` compatibility alias) | Vehicle/fleet operations; canonical path after EMS-0024. |
| `backend_routes_reports.js` | Operational and response reporting; source comments explicitly exclude patient/contact/narrative fields from report output. |
| `backend_routes_location.js` | Unit-location reporting and geocoding; checks that the reporter is assigned to the unit and broadcasts status changes when Socket.IO is available. |
| `backend/routes/units.routes.js` (canonical after EMS-0027); `backend/backend_routes_units.js` (compatibility alias) | Unit listing with live position/crew/fleet detail and status transitions; transition rules, event recording and override auditing are delegated to `backend_dispatch.js`. The server keeps this router after location and before compliance. |
| `backend/routes/compliance.routes.js` (canonical after EMS-0029); `backend/backend_routes_compliance.js` (compatibility alias) | Certification listing, vehicle inspection-due listing, and read-only audited PCR Review. The server keeps this router after Units and before PCR routes. Investigations remains unavailable because no backing table exists. |
| `backend_routes_pcr.js` | ePCR chart creation/read, narrative, vitals, submission and crew chart list. EMS-0048 adds the associated encrypted clinical-details API to `backend_routes_pcr_detail.js`; this original route remains the chart and core ePCR resource owner. |
| `backend_routes_pcr_detail.js` | PCR procedures, medications, disposition and the EMS-0048 encrypted clinical-details endpoints. Signature upload remains blocked until private object storage is integrated. |
| `backend_routes_audit.js` | Audit-log search and verification; reading the audit log is itself audited. |
`server.js` is the definitive route registration list. When a route is added or removed, update the route map and inventory in the same release.
## 3. Shared backend services and boundaries
| Module | Observed responsibility / consumers |
|---|---|
| `backend/server.js` | Express bootstrap, middleware, route registration, public health/version routes and error boundary. `/health` reads `EMS_VERSION.backendBuild`; `/version` reads `publicEmsVersion()` from the same validated root `version.json` authority. |
| `backend/backend_db.js` | PostgreSQL pool, transaction/tenant context and RLS-facing database access. |
| `backend/backend_auth.js` | Authentication, session and role middleware used by route modules. |
| `backend/backend_mfa.js` | Authenticator MFA and recovery implementation. |
| `backend/backend_dispatch.js` | Dispatch/unit status-transition rules and incident event helpers; used by unit/incident routes. |
| `backend/backend_geocode.js` | Address/geocoding integration used by location/facility workflows. |
| `backend/backend_websocket.js` | Socket.IO attachment and metadata/status broadcasts; imported by server and location/unit routes. Vercel does not provide the long-lived socket path. |
| `backend/backend_audit.js` | Audit-view/denied-action helpers used by audit-sensitive route modules. |
| `backend/backend_pcr_access.js` | PCR chart access/status/clinical-level decisions shared by ePCR routes. |
| `backend/backend_pcr_crypto.js` | EMS-0048 AES-256-GCM/HKDF encryption and versioned environment-key loading for encrypted PCR clinical details; this is not managed per-tenant KMS. |
| `backend/backend_version.js` | Imports and validates root `version.json`; supplies public `/api/version` metadata and the `EMS_VERSION.backendBuild` marker consumed by `/health`. |
| `backend/platform_release_manager.js` | Legacy/dormant Release Manager and GitHub App/deployment coordination; not used for version selection in the shared deployment. |
These are shared services, not independent HTTP routers. Do not rename or relocate them based only on filename or because their imports are indirect.
## 4. Tests, build and repository guardrails
EMS-0022 added `backend/tests/incident-router-api-regression.test.js` to the existing `backend/package.json` `tests/*.test.js` glob. EMS CI #83 passed on the EMS-0022 apply commit, including the PostgreSQL 16 + PostGIS backend suite that executes this test. EMS-0023 adds `backend/tests/incident-router-module-location.test.js`; EMS CI #84 passed on exact EMS-0023 apply commit `025bb848fbe19710df1484b1f3730025172b8ea1`.
EMS-0024 adds `backend/tests/fleet-router-module-location.test.js` and preserves the existing PostGIS-backed `backend/tests/manning.test.js` API behavior coverage. EMS-0025 added `backend/tests/schedule-api.test.js` against disposable PostgreSQL/PostGIS; its corrected fixture, candidate preflight and EMS CI #88 passed on the exact EMS-0025 apply commit.
EMS-0026 moved the Schedule implementation to `backend/routes/schedule.routes.js`, changed only three relative imports and the server import, and retains the former path as a one-line compatibility re-export. The EMS-0026 module-location test asserts alias identity and the existing route registration order. EMS-0027 adds `backend/tests/units-router-module-location.test.js` for canonical/legacy module identity and the Units server registration position.
| Path | Role |
|---|---|
| `backend/tests/` | Backend unit/integration suites. API/database integration tests require a disposable PostgreSQL 16 + PostGIS database. The normal `node --test --test-timeout=120000` suite remains unchanged. |
| `backend/package.json` | Backend package scripts. `test` runs the unchanged backend test suite, then invokes `test:nextreport-poc`; that guarded script launches the long NextReport evaluation in a separate Node process only for the exact EMS-0035 upload candidate preflight. |
| `experiments/nextreport-poc/` | Pinned NextReport source evaluation runner, readme and invented report/data fixtures. Clone/build/harness artifacts are generated only under runner temporary storage. |
| `backend/tests/version-source.test.js` | Root version JSON/backend version-source regression checks. |
| `backend/tests/project-map.test.js` | Exercises the project-map checker. |
| `web/src/__tests__/` | Vitest/React Testing Library browser-component regression tests, including version display. |
| `web/vite.config.js` | Vite build and Vitest configuration. |
| `scripts/check-project-map.mjs` | Validates map schema, normalized relative paths, duplicate entries within scopes, and that mapped paths exist as repository files. It does **not** discover imports, verify Markdown links or prove files are unused. |
| `.github/workflows/ci.yml` | Backend/PostgreSQL/PostGIS tests plus web tests and production build. |
| `.github/workflows/update-and-setup.yml` | Protected Protocol v3 validation, candidate tests/build and source publication. |
| `.github/workflows/deploy-release.yml` | Legacy/dormant historical-version deployment selector; not part of normal `main`-based releases. |
## 5. Naming and module-boundary findings
These are candidates for later work, not automatic rename/delete instructions.
| Current path(s) | Finding | Safe next step |
|---|---|---|
| `backend/routes/incidents.routes.js` plus `backend/backend_routes_example.js` | EMS-0023 places the incident/call/assignment/mutual-aid implementation at the canonical route path. `backend/server.js` imports the canonical path. The former path is a one-line re-export only; there is no duplicated route logic. | Keep the alias until a manual dynamic/runtime-reference review and regression checks prove no supported consumer remains. Then remove it only with Protocol v3's exact SHA-256-verified deletion process. |
| `web/src/EMSChromeEnhancements.jsx` | Active shell enhancer, but the name does not communicate its precise scope. | Inspect component responsibilities and all references before considering a name or split. |
| `web/src/DispatchReliability.jsx` and `web/src/dispatch_reliability.js` | Both are active and imported by `main.jsx`; one is the React UI component and the other installs reliability/fetch instrumentation. Similar names do not mean duplicate implementations. | Keep both until contracts and tests are documented; consider clearer component/service naming only with reference proof. |
| `web/src/appearance.css` and `web/src/appearance_light_fixes.css` | Both are active stylesheets; the supplemental file contains Light-mode overrides. | Consolidate only after selector ownership is mapped and Dark/Light browser regression coverage exists. |
| `web/src/App.jsx` | Central session/navigation composition; the detailed 11-view count in this historical entrypoint snapshot is anchored to EMS-0018, not the current shell. | Consider extracting session/navigation/view registry in a later module-boundary phase; keep role visibility separate from server authorization. |
| `backend/backend_routes_example.js`, `backend/backend_routes_fleet.js`, `backend/backend_routes_schedule.js` and `backend/backend_routes_units.js` | Compatibility re-export paths after EMS-0023, EMS-0024, EMS-0026 and (if EMS-0027 passes) EMS-0027 respectively; no route logic should be added to aliases. | Retain until each receives a separate dynamic/runtime-reference review and exact checksum-verified removal gate. |
| `backend/backend_routes_admin.js` | Broad agency/personnel/staffing responsibility; a candidate for finer domain boundaries, not a confirmed defect. | Measure route groups, shared helpers and tests before splitting. |
| `backend/README.md` | Historical EMS-0020/0021 note: a stale documented health marker differed from the server and root version authority. EMS-0050 removes the separate literal entirely: `/health` now uses `EMS_VERSION.backendBuild` and `/version` uses `publicEmsVersion()`. | Keep both endpoints bound to validated root `version.json`; do not add a second hardcoded backend-build marker. |
### Unused and redundant files
No source file is classified as confirmed orphaned or safe to delete. The EMS-0020 report at [`audits/EMS-0020-reference-audit.md`](audits/EMS-0020-reference-audit.md) is immutable historical evidence; EMS-0023 is the post-Incidents scan, EMS-0024 the post-Fleet scan, EMS-0025 the pre-Schedule scan, EMS-0026 the post-Schedule scan, EMS-0027 the post-Units scan, EMS-0029 the post-Compliance scan, EMS-0030 the post-Facilities scan and EMS-0031 the latest post-Inspections scan.
Static analysis cannot prove the absence of computed imports, string-built paths, runtime registration, package-script conventions or generated/runtime-loaded assets; manually review those before removal.
## 6. Project-map coverage history
The original project map listed only a subset of the server-mounted routers and omitted several directly imported browser modules and consoles. EMS-0016 expanded the observed backend route modules, shared services, browser entrypoint, 11 consoles, active styles/shell helpers and source inventory in both human and machine maps. EMS-0019 added the durable versioned audit-report location. EMS-0020 expanded the report to production, operations and test roots and CSS/SCSS imports.
EMS-0021 published the target architecture contract and synchronized human navigation without moving application paths. EMS-0022 added incident API regression coverage; EMS-0023 moved the incident implementation to `backend/routes/incidents.routes.js`. EMS-0024 moved Fleet to `backend/routes/fleet.routes.js`. EMS-0025 added Schedule API regression coverage; EMS-0026 moved the implementation to `backend/routes/schedule.routes.js` and left the old path as a compatibility re-export.
EMS-0027 published the Units path-only migration, preserving its location between location and compliance routes; EMS-0029, EMS-0030 and EMS-0031 subsequently published Compliance, Facilities and Inspections path migrations. EMS-0032 reconciled current-state documentation; EMS-0033 records the single-main-version policy and marks the historic version selector dormant. Each route remains a separate migration and is recorded in release-specific audit evidence.
`check-project-map.mjs` remains a path-existence/schema checker. The reference scanner adds literal import, configured filename-reference, local Markdown-link and static reachability checks. See [`REFERENCE_AUDIT.md`](REFERENCE_AUDIT.md). Its output is review evidence, not authority to delete files.
## 7. Audit boundary and next actions
- **Verified detailed wiring snapshot:** `server.js` imports/mounts 16 routers; `main.jsx` imports the browser shell/reliability helpers; `App.jsx` registers 11 consoles. This inventory is anchored to EMS-0018 and must be refreshed when source paths or registrations change.
- **Latest published application-source audit:** EMS-0031 distinguishes production runtime, operations and tests, includes CSS/SCSS `@import` edges, verifies the canonical Inspections route and compatibility alias, and reports 173 files / 101 source modules / 104 dependency files / 196 resolved dependencies / 0 unresolved imports / 0 broken local Markdown links in [`audits/EMS-0031-reference-audit.md`](audits/EMS-0031-reference-audit.md). Earlier release reports remain immutable historical snapshots; these measurements predate EMS-0048.
- **Manual review remains required:** computed/dynamic imports, runtime reflection, command wrappers, generated assets, SQL references and browser behavior.
- **Next ePCR priorities after EMS-0051:** operational KMS workload identity/IAM, key custody and independent recovery/backup-restore drills; separately design encryption for existing vitals, procedures, medications, disposition and narrative resources; keep finalized ciphertext immutable. Keep signatures/private storage, NEMSIS schema validation/submission and billing separate. Use invented data only.


## EMS-0050 current source additions

The following files were added or extended by the EMS-0050 tenant clinical-key lifecycle increment. The historical wiring/counts above remain historical; this addendum is the current source-navigation update.

| Area | Current file | Responsibility |
|---|---|---|
| Key provider | `backend/backend_pcr_key_provider.js` | Validates the environment-backed versioned master-key provider (versions 1–99); exposes version metadata only. It is not a cloud KMS adapter. |
| Clinical crypto | `backend/backend_pcr_crypto.js` | Preserves the AES-256-GCM/HKDF/AAD format and uses the provider to select key versions. |
| Rotation service | `backend/backend_pcr_key_rotation.js` | Tenant-scoped status counts and atomic bounded re-encryption of eligible non-finalized encrypted details. |
| Protected PCR API | `backend/backend_routes_pcr_detail.js` | Adds `it_admin`-gated key status and rotation endpoints while preserving existing chart-access routes. |
| Audit | `backend/backend_audit.js` | Adds explicit metadata-only audited maintenance-change writes for clinical key rotation. |
| IT admin screen | `web/src/consoles/pcr_key_management_console.jsx` | Shows configured/active key versions and aggregate rotation status; starts a batch only after confirmation. |
| IT admin styles | `web/src/consoles/pcr_key_management_console.css` | Responsive, theme-aware key-management controls. |
| Tests | `backend/tests/pcr-clinical-key-rotation.test.js`, `backend/tests/pcr-clinical-crypto.test.js`, `web/src/__tests__/pcr-key-management-console.test.jsx` | Tenant isolation, real PostGIS rotation/finalization/audit tests, key-version and UI contract tests. |
| Feature specification | `docs/product/PCR_CLINICAL_KEY_ROTATION.md` | Provider limits, rotation workflow, finalized-record behavior and recovery/retirement warnings. |
| Shared version/health marker | `backend/server.js` | Serves `/version` from `publicEmsVersion()` and `/health` from `EMS_VERSION.backendBuild`; both use the validated root `version.json` backend build marker. |

EMS-0050 reuses existing schema, forced RLS, runtime grants and audit_log. It has no database migration. Finalized PCR ciphertext remains on its original key version because the database trigger prohibits updates; all referenced old keys must remain available. `retirementSafe` covers live database rows only, not backups, exports, replicas or disaster-recovery copies.


## EMS-0051 current candidate source additions

This addendum describes paths in the EMS-0051 candidate tree; they are not yet part of the applied main source.

| Area | Candidate path | Responsibility |
|---|---|---|
| AWS KMS protocol client | `backend/backend_aws_kms.js` | Server-only SigV4 JSON protocol calls, immutable CMK validation, tenant tag check, GenerateDataKey/Decrypt and fail-closed errors. Static AWS credentials only. |
| Tenant envelope provider | `backend/backend_pcr_kms.js` | Tenant key reference, wrapped data-key lookup, encryption context, legacy-key compatibility, KMS provisioning and data-key activation. |
| Version/legacy key checks | `backend/backend_pcr_key_provider.js`, `backend/backend_pcr_crypto.js` | Preserve EMS-0050 environment keys and AES-GCM/HKDF ciphertext format; reject setup when any referenced legacy version is unavailable. |
| KMS-aware PCR detail routes | `backend/backend_routes_pcr_detail.js` | Existing chart-access read/write path plus IT-admin-only KMS status/configuration/rotation actions. |
| KMS-aware batch rotation | `backend/backend_pcr_key_rotation.js` | Tenant-scoped bounded `SKIP LOCKED` batches; default 5/max 10 for KMS; finalized rows remain immutable. |
| Database migration | `backend/scripts/upgrade_pcr_kms.js` | Idempotent tenant key-version schema, forced RLS, unique key assignment, immutable envelopes and guarded SECURITY DEFINER functions. |
| Migration entrypoints | `backend/migrate.js`, `backend/scripts/run_upgrade.js` | Apply the migration after the EMS-0048 clinical schema in fresh and existing databases. |
| Candidate tests | `backend/tests/aws-kms-client.test.js`, `backend/tests/pcr-kms-contract.test.js`, `backend/tests/pcr-clinical-kms-integration.test.js` | Mocked AWS protocol and disposable Postgres/PostGIS tenant/RLS/grant/rotation tests. Hosted PostGIS test remains required. |
| Clinical Keys UI | `web/src/consoles/pcr_key_management_console.jsx`, `web/src/consoles/pcr_key_management_console.css`, `web/src/__tests__/pcr-key-management-console.test.jsx` | Tenant IT-admin-only KMS setup and key lifecycle controls; browser never receives AWS credentials or key material. |
| KMS architecture | `docs/product/PCR_CLINICAL_KMS.md` | Candidate architecture, operating prerequisites, limits and acceptance gates. |

EMS-0051 declares `requires_database:true`. Its candidate migration has not run in production; full hosted Postgres 16 + PostGIS tests, web tests and production build must pass before separate owner approval.
