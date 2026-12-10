# EMS Target Architecture and Migration Contract

> **Current applied source state (verified 2026-12-10):** EMS-0032 is applied at `5d63e497c1eb57731e0c5d4b1622bf390484790d` (sequence 32, backend build 20; source base `1d3d4948cb667471fa0240bb6b199a8b07e63415`). Its receipt records successful backend/PostgreSQL 16 + PostGIS, web-test and production-build candidate preflight. EMS-0032 changed documentation/release metadata only; EMS-0031 remains the latest generated application-source static audit (173 files, 101 source modules, 104 dependency files, 196 resolved dependencies, no unresolved imports or broken local links). Post-publication CI for EMS-0032 and Vercel/live `/api/version` remain independently unverified.



**Current applied source:** EMS-0032 at `5d63e497c1eb57731e0c5d4b1622bf390484790d` — “Apply EMS-0032 (validated EMS update)”.
**Application version:** EMS-0032 · sequence 32 · backend build marker 20.
**EMS-0032 source base:** `1d3d4948cb667471fa0240bb6b199a8b07e63415` — EMS-0031 apply commit.
**Latest published static audit:** [`audits/EMS-0031-reference-audit.md`](audits/EMS-0031-reference-audit.md): 173 files, 101 source modules, 104 dependency files, 196 resolved dependencies, zero unresolved imports and zero broken local Markdown links.
**Post-publication CI:** EMS CI #102 is not independently verified in this review. Vercel Production deployment/live `/api/version` remain separate and unverified. EMS-0032 reconciles documentation only.

> This document defines the target structure and migration contract. EMS-0023 populated `backend/routes/` with `incidents.routes.js`; EMS-0024 added `fleet.routes.js`; EMS-0026 added `schedule.routes.js`; EMS-0027 added `units.routes.js`; EMS-0029 added `compliance.routes.js`; EMS-0030 added `facilities.routes.js`; EMS-0031 added `inspections.routes.js`. All former flat paths remain compatibility re-exports pending separate manual review.

## 1. Verified audit findings

The EMS-0020 persisted static audit reports:

| Measure | Result |
|---|---:|
| Repository files scanned | 140 |
| Source modules scanned | 84 |
| Dependency files scanned (source + styles) | 87 |
| Style modules scanned | 3 |
| Static relative dependencies resolved | 169 |
| Unresolved relative imports | 0 |
| Markdown links checked | 117 |
| Unresolved local Markdown links | 0 |
| Production-runtime reachable modules | 57 |
| Operations reachable modules | 38 |
| Test reachable modules | 73 |

These are overlapping reachability graphs, not disjoint file counts. A module can legitimately be reachable from more than one group.

The EMS-0020 audit snapshot recorded 23 configured textual references to `backend/backend_routes_example.js`; this count is historical and must not be treated as the current post-migration count. EMS-0023 moves the route implementation to `backend/routes/incidents.routes.js`, updates `backend/server.js`, and keeps the former path as a one-line compatibility re-export. The EMS-0024 report is the post-Fleet historical static snapshot. EMS-0025 generated the pre-migration report with Schedule at its former path. EMS-0026 published the post-Schedule audit. EMS-0027 published the post-Units audit and retained its old path as a compatibility re-export. EMS-0029 adds explicit canonical/legacy Compliance reference targets; no alias is removed based only on static reachability.

### Residual findings and their interpretation

- The EMS-0020 historical report listed `backend/scripts/dev_token.js` as not statically reachable from a configured group. Manual inspection at that time showed a development/testing-only JWT minting utility that reads a locally generated private key. Retain it unless a fresh release report and a new manual review justify a separate decision; never run it in production, commit private keys or treat static reachability as deletion approval.
- The EMS-0020 report listed unmatched patterns `web/*.test.*`, `web/*.spec.*` and `web/**/*.spec.*`. The configured `web/**/*.test.*` pattern discovered the existing web tests under `web/src/__tests__/` at that snapshot. Consult the latest published EMS-0031 report for the current configured patterns. EMS-0030 published the Facilities path move; EMS-0031 published the Inspections path move and its generated report.
- The web package runs `vitest run`; its Vite test configuration does not define a narrower custom `include` or `exclude`. Keep the scanner's test discovery aligned with Vitest's effective defaults.
- The audit is static. It does not trace arbitrary shell scripts, computed imports, reflection, dependency injection, generated paths, SQL-loaded code, arbitrary CSS `url()` assets, remote integrations or all runtime registrations. Browser behavior still requires acceptance testing.
- `backend/README.md` had a stale build marker 14 on the earlier baseline. EMS-0021 corrected it to 20; this was documentation-only and did not change backend implementation.

## 2. Architecture principles

1. **One runnable application tree.** `backend/` and `web/` remain the only active application roots. `releases/` stores manifests, receipts, audit evidence and narrowly justified backups; `uploads/` remains the Protocol v3 inbox.
2. **Stable composition roots.** Keep `backend/server.js` and `web/src/main.jsx` as stable entrypoints. Move modules behind them in small slices.
3. **Business-domain ownership before folder cosmetics.** A file moves only after its responsibility, callers, imports, tests, operational use and runtime contract are understood.
4. **One cohesive migration per release.** Do not combine backend route moves, frontend console moves, stylesheet consolidation, permission changes and schema work.
5. **No duplicated business logic.** A temporary one-line re-export alias is acceptable when static analysis cannot conclusively exclude opaque computed/runtime consumers. It must contain no duplicate implementation, must not be used by the production composition root, and must have an explicit manual-review and checksum-verified removal condition.
6. **Server-side security remains authoritative.** Frontend visibility is not authorization. Preserve authenticated server identity, tenant context, PostgreSQL RLS, restricted runtime roles, MFA/session controls, audit integrity and mutual-aid privacy.
7. **Database history is load-bearing.** Do not casually move, reorder or rewrite migrations. Repository-structure releases declare no DDL.
8. **Realtime is non-authoritative.** Messages remain metadata-only invalidation hints; authenticated REST/database reads and reconciliation remain authoritative.
9. **Static reachability never authorizes deletion.** Every keep/rename/merge/remove action requires manual evidence and regression coverage.

## 3. Proposed destination layout

The following is the broader logical destination. EMS-0023 created `backend/routes/` with the incident router, EMS-0024 added Fleet, EMS-0026 added Schedule, EMS-0027 added Units, EMS-0029 added Compliance, EMS-0030 added Facilities and EMS-0031 added Inspections; remaining directory assignments stay provisional until each module's complete contents and consumers are reviewed. Do not create empty folders merely to match this drawing.

```text
EMS/
├── backend/
│   ├── server.js                    # stable Express composition root
│   ├── routes/                      # HTTP routers grouped by business domain
│   ├── services/                    # domain operations and orchestration
│   ├── middleware/                  # request, session, role and tenant middleware
│   ├── infrastructure/              # database, audit, realtime, geocoding, integrations
│   ├── migrations/                  # ordered schema history; preserve order
│   ├── scripts/                     # bootstrap, upgrade and local-only operations
│   └── tests/                       # unit and disposable-DB integration tests
├── web/
│   ├── index.html                   # stable browser entry document
│   └── src/
│       ├── main.jsx                 # stable browser bootstrap
│       ├── app/                     # session-aware shell and view composition
│       ├── features/                # dispatch, ops, schedule, field, ePCR, QA, etc.
│       ├── shared/                  # API transport, shared components and map helpers
│       ├── appearance/              # theme preference logic and owned styles
│       ├── runtime/                 # shell/reliability instrumentation contracts
│       └── __tests__/               # browser/component regression tests
├── docs/                            # product, architecture, operations, quality, roadmap
├── scripts/                         # repository maps, reference scanner and checks
├── releases/                        # release receipts, manifests and evidence
├── uploads/                         # one pending Protocol v3 archive
└── .github/workflows/               # protected Protocol v3 updater and CI; legacy deploy-release selector is dormant
```

### Explicit restraints

- Do not create `backend/src/` without a concrete architectural benefit and a complete import plan.
- Do not move all 16 backend routers at once. A `routes/` directory may be populated incrementally while untouched routers remain at their current paths.
- Do not treat `DispatchReliability.jsx` and `dispatch_reliability.js` as duplicates; the former is UI and the latter is instrumentation/installation code.
- Do not remove `appearance_light_fixes.css`; it is imported by the browser bootstrap and has an active theme role.
- Do not consolidate theme state and theme CSS until ownership and browser behavior are separately mapped.

## 4. Backend domain boundaries

`backend/server.js` currently mounts 16 routers. Registration order matters: authentication and platform routes precede protected agency routes. The target `backend/routes/` area should eventually use explicit domain names such as:

| Current responsibility | Target concept | Required preservation |
|---|---|---|
| Authentication and MFA | `routes/auth.routes.js` | Login/session setup remains mounted before protected routes. |
| Platform administration | `routes/platform.routes.js` | Keep platform-administrator boundary separate from agency administration. |
| Incident, call, assignment and mutual aid | `routes/incidents.routes.js` | Preserve router authentication, role checks, tenant context, redaction, audit writes and dispatch events. |
| Agency administration/personnel | `routes/admin.routes.js` | Do not merge platform and agency privileges. |
| Fleet | `routes/fleet.routes.js` | Preserve vehicle status, crew-dependent assignment, `withTenant`, role gates and `unit_vehicle_log` history. |
| Scheduling | `routes/schedule.routes.js` | Preserve bounded reads, `mine`, max-24-hour shifts, overlap/all-or-nothing occurrences, `can_drive` eligibility, tenant context and explicit dry-run/apply behavior. EMS-0025 added API regression coverage; EMS-0026 moved the module while preserving its endpoint contract. |
| Units | `routes/units.routes.js` | Preserve the authenticated unit listing shape, tenant-scoped query, location/crew/fleet details, row-locked status transition, crew-only-own-unit restriction, supervisor/dispatcher override validation, unit status history, incident events and metadata-only broadcasts. EMS-0027 moves only the module path and retains a legacy re-export. |
| Compliance | `routes/compliance.routes.js` | Preserve authentication, tenant-scoped certification/vehicle reads, PCR reviewer roles, audited read-only PCR Review, response fields and route registration after Units/before PCR. EMS-0029 moves only the module path and retains a legacy re-export. Investigations remains unavailable pending a reviewed tenant-owned schema. |
| Facilities | `routes/facilities.routes.js` | EMS-0030 moves only the module path; preserve authenticated reads, supervisor/IT-admin writes, `withTenant`, filters, pagination, geocoding and response fields. The old path remains a compatibility re-export; mount after Inspections/before Schedule. |
| Inspections | `routes/inspections.routes.js` | EMS-0031 moves only the module path; preserve authenticated checklist/status reads, supervisor/IT-admin checklist and periodic-inspection writes, crew/clinical-level check gates, `withTenant`, SQL, response fields and the mount after QA/before Facilities. The old path remains a compatibility re-export. |
| Inspections, facilities, location, QA/QI, PCR, reports and audit | Domain route modules | Move one cohesive domain at a time after tracing all consumers. |

Shared modules should be classified by actual ownership: database/RLS context, authentication/session, audit, dispatch lifecycle, geocoding, realtime, PCR access, version read model and the abandoned legacy Release Manager integration are distinct contracts. Do not combine them in one sweep.

## 5. Frontend domain boundaries

`web/src/main.jsx` is the browser bootstrap. `App.jsx` is the session-aware shell and currently composes 11 user-facing consoles. The eventual `features/` area should group a console with only the components, hooks and feature-specific API adapters it owns. Shared UI belongs in `shared/` only when at least two features genuinely consume the same abstraction.

Preserve these ownership distinctions:

- The API client is shared transport, not a replacement for backend authorization.
- Call intake, CallDraftTray and map/address helpers have cross-screen responsibilities and must be traced before moving.
- Theme preference logic and theme CSS are related but not interchangeable.
- Shell enhancement UI, reliability UI and reliability instrumentation are separate roles.
- The company and platform version displays consume the same `/api/version` from root `version.json`. The legacy Release Manager selector/workflow is abandoned/dormant and is not used for version or deployment selection.

Any appearance migration requires Dark and Light visual regression on desktop and phone. A successful Vite build alone does not establish usable contrast, date/time selection, map keys, dialog behavior or touch targets.

## 6. Migration gates

### Gate A — documentation baseline (EMS-0021)

EMS-0021 delivers this target architecture, replaces the EMS-0020 HANDOFF's nine auto-preserved overlap blocks with one coherent operating snapshot, preserves the exact live pre-cleanup document at the updater-generated release backup path, synchronizes `HANDOFF.md`, `PROJECT_MAP.md`, `docs/architecture/SOURCE_INVENTORY.md`, `docs/README.md` and `docs/roadmap/ROADMAP.md`, and corrects the backend README health marker to build 20. No application source, SQL, permission or workflow changes are included.

### Gate B — domain review and behavioral regression (EMS-0022)

EMS-0022 records the incident router's runtime composition, endpoint contracts, five sibling imports, authorization/tenant/audit/redaction invariants and the planned destination path. Its API-level integration test covers detail visibility, mutual-aid grant/revoke role gates, the duration cap, shared-incident identity redaction, list/detail view auditing and denied-action auditing. The EMS-0022 candidate preflight and post-publication EMS CI #83 passed on exact apply commit `59ecceb6ed83de1b3769a7d00455d987a16695b5`, including PostgreSQL 16 + PostGIS.

The 23-reference figure is the EMS-0020 historical snapshot. EMS-0023 retains the EMS-0022 evidence and regenerates exact path matches after the route move.

### Gate C — first backend vertical slice (EMS-0023)

EMS-0023 moves the route implementation to `backend/routes/incidents.routes.js`, changes only its five relative sibling imports, updates `backend/server.js`, scanner configuration, tests, maps and current documentation, and preserves the exact server registration order. The former `backend/backend_routes_example.js` path remains a one-line re-export because the static audit cannot conclusively rule out every computed/runtime import. A module-identity test proves that the alias and canonical path return the same router instance. The generated EMS-0023 audit is listed in the package so that hosted candidate preflight can publish its exact post-migration measurements.

The release preserves default export shape, authentication/role middleware, tenant context, RLS, audit calls, identity redaction, transaction boundaries and all route behavior. It declares no database changes. The alias is not a second implementation and may be removed only after separate manual dynamic/runtime-reference review and regression tests, followed by Protocol v3's exact checksum-verified deletion procedure.

### Gate D — Fleet route vertical slice (EMS-0024)

EMS-0024 moves the Fleet implementation from `backend/backend_routes_fleet.js` to `backend/routes/fleet.routes.js`, changes only its two relative imports and the server import, retains the old path as a one-line compatibility re-export, and asserts that Fleet remains mounted after schedule and before reports. Existing `manning.test.js` continues to exercise the real API against disposable PostgreSQL; a new module-location test checks alias identity and route order. No route behavior, permissions, tenant rules, SQL or database schema changes are included. The EMS-0024 hosted audit is retained as a historical snapshot; EMS-0025 is the pre-Schedule-migration snapshot; EMS-0026 published its post-migration report. EMS-0027 published the post-Units report; EMS-0031 is the latest published application-source report; EMS-0032 changed documentation only.

### Gate E — Schedule API regression gate (EMS-0025)

EMS-0025 adds a real HTTP integration suite for the existing `backend/backend_routes_schedule.js` against disposable PostgreSQL 16 + PostGIS. It verifies role gates, bounded ranges, field/driver eligibility, occurrence batches and rollback, tenant isolation, updates/deletes and the crew-units-as-scheduled dry-run/apply behavior. The release updates the audit and documentation only: the Schedule router, server import, SQL, permissions and business behavior remain unchanged.

### Gate F — Schedule route vertical slice (EMS-0026)

EMS-0025 added the disposable-PostgreSQL Schedule API regression suite. The corrected fixture uses `users.user_id` only for session identity and the generated `crew_members.crew_member_id` for Schedule API requests; candidate preflight and exact post-publication EMS CI #88 passed on EMS-0025 apply commit `1db3832a162fae8f80326669e475488bfe0d5c6d`. EMS-0026 moved the implementation to `backend/routes/schedule.routes.js`, changed only its sibling import prefixes and server import, retained `backend/backend_routes_schedule.js` as a one-line compatibility re-export, and added a module-identity/mount-order test. The mount position remains after facilities and before Fleet. No endpoint logic, database structures, permissions or SQL changed. EMS CI #89 passed on exact EMS-0026 apply commit `46fc4f4c4b11c178f472efd5d9687b341619f25b`.

### Gate G — Units route vertical slice (EMS-0027)

EMS-0027 moved the Units router from `backend/backend_routes_units.js` to `backend/routes/units.routes.js`. Only its four relative import prefixes and the server import path changed; the `/api` mount remains after `locationRoutes` and before `complianceRoutes`. The old path is a one-line compatibility re-export. Existing `dispatch-lifecycle.test.js` and `api-client.test.js` continue to exercise unit transition, crew access, race, history, override and listing behavior; a module-location test locks alias identity and mount position. The EMS-0027 receipt records successful hosted backend/PostGIS, web-test and production-build preflight; exact-commit post-publication CI and production deployment remain unverified. No endpoint behavior, SQL, permissions, tenant rules, schema or database migrations changed.

### Gate H — Inspections route vertical slice (EMS-0031) — published

EMS-0031 moved the existing inspection router from `backend/backend_routes_inspections.js` to `backend/routes/inspections.routes.js`, changed only its two relative imports and the `backend/server.js` import, kept the legacy path as a one-line compatibility re-export, and preserved the existing mount after QA and before Facilities. The module-identity/order test, repository audit configuration, maps, inventory and migration review were updated. The receipt records successful backend/PostgreSQL 16 + PostGIS, web-test and production-build candidate preflight; the generated audit reports 173 files / 101 source modules / 196 resolved dependencies / zero unresolved imports or local Markdown links. EMS CI #101 passed on exact apply commit `1d3d4948cb667471fa0240bb6b199a8b07e63415`. No endpoint, SQL, role, tenant, schema or database behavior changed.

### Gate I — remaining backend services

Move shared modules only after their dependency graph is documented. Keep migrations and SQL history stable. Do not refactor business logic in the same release as a path-only move.

### Gate J — frontend features

Move one console/feature slice at a time. Preserve `main.jsx`, session/shell behavior, API contracts and role-based navigation. Validate desktop, tablet and phone, both themes, loading/empty/error/recovery states and touch/focus behavior.

### Gate K — cleanup and acceptance

Remove shims or files only after manual reference review and tests prove no consumer remains. Finish with whole-repository map/reference/Markdown checks, backend/PostGIS CI, web tests/build, browser/phone acceptance, tenant/security regression, deployment evidence and live `/api/version` confirmation.

## 7. Release plan

| Release | Scope | Boundary |
|---|---|---|
| EMS-0020 | Entrypoint audit completeness | Published. Audit tooling/report only; no source path changes. |
| EMS-0021 | Clean HANDOFF, target architecture and synchronized documentation; correct backend README build marker 14 to 20 | Published. No application source, SQL, permission or workflow changes. EMS CI #82 passed on the exact apply commit. |
| EMS-0022 | Incident-router domain review and API-level regression gate | Published; candidate preflight and EMS CI #83 passed on exact apply commit `59ecceb6ed83de1b3769a7d00455d987a16695b5`. |
| EMS-0023 | Move the incident router to `backend/routes/incidents.routes.js`; retain a one-line compatibility alias; refresh audit/report and documentation | Published at `025bb848fbe19710df1484b1f3730025172b8ea1`; candidate preflight and EMS CI #84 passed on the exact apply commit, including PostgreSQL 16 + PostGIS and web tests/build. |
| EMS-0024 | Move Fleet router to `backend/routes/fleet.routes.js`; retain compatibility alias; add module-location test; refresh audit and documentation | Published; candidate preflight and EMS CI #85 passed on exact apply commit `0bc31890718825d5465cdc2c5fb5f4996c0fd9ae`. |
| EMS-0025 | Add Schedule API regression suite and current entrypoint audit; update migration review and HANDOFF | Published. Corrected fixture uses distinct `user_id` and `crew_member_id`; candidate preflight and EMS CI #88 passed on exact apply commit. |
| EMS-0026 | Move Schedule implementation to `backend/routes/schedule.routes.js`; retain compatibility alias; refresh audit/maps/docs | Published; candidate preflight and EMS CI #89 passed on exact apply commit `46fc4f4c4b11c178f472efd5d9687b341619f25b`. |
| EMS-0027 | Move Units implementation to `backend/routes/units.routes.js`; retain compatibility alias; refresh audit/maps/docs | Published at `54091840365a251ddd26c500f43da506460bbc6b`; hosted candidate preflight and generated 160-file/187-dependency audit passed. Exact-commit post-publication CI and production deployment remain unverified. |
| EMS-0028 | Optimize Compliance PCR Review completeness query with one lateral aggregate and add source-contract coverage | Published at `cd03753d992c2f83447d6e1e76c64e905a53c9dd`; receipt records backend/PostGIS, web tests and production build passed. Exact-commit post-publication CI and production deployment remain unverified. |
| EMS-0029 | Move Compliance route implementation to `backend/routes/compliance.routes.js`; retain alias; add module-location regression and update maps/docs | Published. Manual post-publication EMS CI on exact apply commit passed 126 backend tests, 120 web tests across 7 files and production build. Automatic trigger and Vercel/live version remain separate unverified gates. |
| EMS-0030 | Move Facilities route implementation to `backend/routes/facilities.routes.js`; retain alias; add module-location regression; refresh audit/maps/docs | Owner-reported published. Exact apply SHA, generated audit, post-publication CI and production deployment are not independently verified in this session. Preserve registration after Inspections and before Schedule. |
| EMS-0031 | Move Inspections route implementation to `backend/routes/inspections.routes.js`; retain alias; add module-location regression; refresh audit/maps/docs | Published at `1d3d4948cb667471fa0240bb6b199a8b07e63415`. Candidate backend/PostgreSQL 16 + PostGIS, web tests and production build passed; EMS CI #101 passed on the exact apply commit. Latest static audit: 173 files / 101 source modules / 196 resolved dependencies / zero unresolved imports or broken local links. Vercel/live version remains unverified. |
| EMS-0032 | Reconcile HANDOFF, project map, inventory, target architecture, reference-audit guidance, docs index and roadmap with EMS-0031 receipt/audit evidence | Applied at `5d63e497c1eb57731e0c5d4b1622bf390484790d`; documentation/release metadata only; candidate backend/PostGIS, web tests and production build passed; no database upgrade. |
| EMS-0033 | Align current documentation with the owner-confirmed single `main` application version shared by all companies; mark the historical Release Manager/deploy-release selector abandoned/dormant | Documentation-only policy reconciliation; no application code, SQL, permissions, protected workflow or database changes. |
| Later releases | One verified backend or frontend domain migration at a time | No unrelated rename/delete bundles; each release independently tested. |

## 8. Release and safety contract

Every package remains one schema-v3 delta ZIP uploaded directly into `uploads/`. The manifest must use `project_registry.mode: merge_current`, match the exact archive filename/release ID/sequence, carry the exact HANDOFF base-member and SHA-256 metadata, and include the updated root `HANDOFF.md`. Ordinary source-file base hashes are derived from the manifest's Git `base_commit`; do not copy stale hashes. Never place `.github/workflows/` in an ordinary release package.

For each delivery, distinguish local checks, candidate preflight, post-publication CI, production deployment, live version confirmation and owner/browser acceptance. No real patient/staff data, secrets, credentials or production exports may enter source, ZIPs, tests or logs. No change to dispatch permissions, clinical access, tenant isolation or authentication behavior is included in these documentation/structure phases.

