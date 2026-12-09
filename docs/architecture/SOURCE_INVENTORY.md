# EMS Source Inventory and Dependency Guide

**Audited source commit:** [`5cc0a82e2832fe3ee06fea71c79c9caaccc9cc5b`](https://github.com/n0nam3-bot/EMS/commit/5cc0a82e2832fe3ee06fea71c79c9caaccc9cc5b)  
**Application version at audit:** EMS-0018 · sequence 18 · backend build marker 20  
**Purpose:** explain which files are wired into the application, what they own, and where a future rename or refactor would have to be coordinated.

This inventory records backend route registration, browser entrypoints, console composition and shared module ownership at the EMS-0018 apply commit. EMS-0017 added the repository-side static reference scanner; EMS-0018 added exact candidate-reference reporting; EMS-0019 persists the complete report in the repository during candidate preflight. No file is declared orphaned or safe to delete from static reachability alone.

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

`web/src/main.jsx` is the actual React bootstrap. The three shell/reliability helpers are imported there, not by `App.jsx`; checking only `App.jsx` would incorrectly suggest they are unused.

`App.jsx` is the session-aware application shell. It maps the following destinations to consoles. Its role map controls navigation visibility; the API and database remain the authorization boundary.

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

Shared UI modules directly imported by `App.jsx` include `call_form.jsx` (CallDraftTray), `api.js`, and `components/ems_version.jsx`. Dispatch's map/address helper is `consoles/map_kit.jsx`. The Platform console and Release Manager component also have a separate version/deployment responsibility.

## 2. Backend startup and route registration

`backend/server.js` is the backend composition root. It creates the Express app, configures request timestamps and JSON handling, enforces database-isolation checks, attaches Socket.IO in non-Vercel environments, publishes `/version` and `/health`, then mounts the API routers under `/api`.

The following 16 route modules are imported and mounted by `server.js` at the audited commit. The order is visible in `server.js`; keep authentication and platform routes ahead of protected agency routes when changing route registration.

| Route module | Responsibility recorded by source/docs |
|---|---|
| `backend_routes_auth.js` | Company sign-in, MFA setup/enable/verify, current-user context, password/session operations. |
| `backend_routes_platform.js` | Separate platform-administrator operations and company/account management. |
| `backend_routes_example.js` | **Real incident/call lifecycle, unit assignment and mutual-aid routes. This is not an example or disposable file.** |
| `backend_routes_admin.js` | Company administration, personnel and staffing-related endpoints. |
| `backend_routes_qa.js` | QA/QI chart review actions. |
| `backend_routes_inspections.js` | Vehicle and other inspection operations. |
| `backend_routes_facilities.js` | Saved agency facilities. |
| `backend_routes_schedule.js` | Shift and schedule operations. |
| `backend_routes_fleet.js` | Vehicle/fleet operations. |
| `backend_routes_reports.js` | Operational and response reporting; source comments explicitly exclude patient/contact/narrative fields from report output. |
| `backend_routes_location.js` | Unit-location reporting and geocoding; checks that the reporter is assigned to the unit and broadcasts status changes when Socket.IO is available. |
| `backend_routes_units.js` | Unit listing and status transitions; transition rules are delegated to `backend_dispatch.js`. |
| `backend_routes_compliance.js` | Certification and fleet-inspection compliance. Source comments identify PCR Review and Investigations as incomplete/unbacked areas. |
| `backend_routes_pcr.js` | ePCR chart creation/read, narrative, vitals, submission and crew chart list. Source comments identify encrypted patient fields that are intentionally not written until encryption exists. |
| `backend_routes_pcr_detail.js` | PCR procedures, medications and disposition. Signature upload is explicitly blocked until object storage is integrated. |
| `backend_routes_audit.js` | Audit-log search and verification; reading the audit log is itself audited. |

The backend README contains the route catalogue. `server.js` is the definitive registration list; when a route is added or removed, update the route map and inventory in the same release.

## 3. Shared backend services and boundaries

| Module | Observed responsibility / consumers |
|---|---|
| `backend/server.js` | Express bootstrap, middleware, route registration, public health/version routes and error boundary. |
| `backend/backend_db.js` | PostgreSQL pool, transaction/tenant context and RLS-facing database access. |
| `backend/backend_auth.js` | Authentication, session and role middleware used by route modules. |
| `backend/backend_mfa.js` | Authenticator MFA and recovery implementation. |
| `backend/backend_dispatch.js` | Dispatch/unit status-transition rules and incident event helpers; used by unit/incident routes. |
| `backend/backend_geocode.js` | Address/geocoding integration used by location/facility workflows. |
| `backend/backend_websocket.js` | Socket.IO attachment and metadata/status broadcasts; imported by server and location/unit routes. Vercel does not provide the long-lived socket path. |
| `backend/backend_audit.js` | Audit-view/denied-action helpers used by audit-sensitive route modules. |
| `backend/backend_pcr_access.js` | PCR chart access/status/clinical-level decisions shared by ePCR routes. |
| `backend/backend_version.js` | Imports and validates root `version.json`; supplies public `/api/version` metadata. |
| `backend/platform_release_manager.js` | Server-side Release Manager and GitHub App/deployment coordination. |

These are shared services, not independent HTTP routers. Do not rename or relocate them based only on their filename or because their imports are indirect.

## 4. Tests, build and repository guardrails

| Path | Role |
|---|---|
| `backend/tests/` | Backend unit/integration suites. API/database integration tests require a disposable PostgreSQL 16 + PostGIS database. |
| `backend/tests/version-source.test.js` | Root version JSON/backend version-source regression checks. |
| `backend/tests/project-map.test.js` | Exercises the project-map checker. |
| `web/src/__tests__/` | Vitest/React Testing Library browser-component regression tests, including version display. |
| `web/vite.config.js` | Vite build and Vitest configuration. |
| `scripts/check-project-map.mjs` | Validates map schema, normalized relative paths, duplicate entries within scopes, and that mapped paths exist as repository files. It does **not** discover imports, verify Markdown links or prove that files are unused. |
| `.github/workflows/ci.yml` | Backend/PostgreSQL/PostGIS tests plus web tests and production build. |
| `.github/workflows/update-and-setup.yml` | Protected Protocol v3 validation, candidate tests/build and source publication. |
| `.github/workflows/deploy-release.yml` | Protected production deployment through the Release Manager. |

## 5. Naming and module-boundary findings

These are **candidates for later work**, not automatic rename/delete instructions.

| Current path(s) | Finding | Safe next step |
|---|---|---|
| `backend/backend_routes_example.js` | Misleading name; the live router handles incidents/calls, assignments and mutual aid. `server.js` imports it as `incidentRoutes`. | Candidate name: `backend/backend_routes_incidents.js`. Before rename, run a complete reverse-reference scan covering JS/JSX imports, tests, docs, workflows, scripts, SQL comments and release tooling. Update all references atomically. |
| `web/src/EMSChromeEnhancements.jsx` | Active shell enhancer, but the name does not communicate its precise scope. | Inspect component responsibilities and all references before considering a name such as `AppShellEnhancements.jsx` or splitting it. |
| `web/src/DispatchReliability.jsx` and `web/src/dispatch_reliability.js` | Both are active and imported by `main.jsx`; one is the React UI component and the other installs reliability/fetch instrumentation. Similar names do not mean duplicate implementations. | Keep both until their contracts and tests are documented; consider clearer component/service naming only with reference proof. |
| `web/src/appearance.css` and `web/src/appearance_light_fixes.css` | Both are active stylesheets; the supplemental file contains Light-mode overrides. | Consolidate only after selector ownership is mapped and Dark/Light browser regression coverage exists. |
| `web/src/App.jsx` | Central session/navigation composition and all 11 view registrations. | Consider extracting session/navigation/view registry in a later module-boundary phase; keep role visibility separate from server authorization. |
| `backend/backend_routes_admin.js` | Broad agency/personnel/staffing responsibility; it is a candidate for finer domain boundaries, not a confirmed defect. | Measure route groups, shared helpers and tests before splitting. |
| `backend/README.md` | Its health endpoint paragraph says build marker 14, while `backend/server.js` returns build marker 20 and root `version.json` declares backend build 20. | Still needs a complete-file documentation correction; root `version.json` remains the version authority. |

### Unused and redundant files

No source file is classified as confirmed orphaned or safe to delete. The complete EMS-0019 static reference report is generated during candidate preflight and persisted at [`audits/EMS-0019-reference-audit.md`](audits/EMS-0019-reference-audit.md). Static analysis still cannot prove the absence of computed imports, string-built paths, runtime registration, package-script conventions or generated/runtime-loaded assets; manually review those before removal.

## 6. Project-map coverage history

The original project map listed only a subset of the 16 server-mounted routers and omitted several directly imported browser modules and consoles. EMS-0016 expanded the observed backend route modules, shared services, browser entrypoint, 11 consoles, active styles/shell helpers and source inventory in both human and machine maps. EMS-0019 adds the durable versioned audit-report location.

`check-project-map.mjs` remains a path-existence checker. The reference scanner adds literal import, configured filename-reference, local Markdown-link and static-reachability checks. See [`REFERENCE_AUDIT.md`](REFERENCE_AUDIT.md). Its output is review evidence, not authority to delete files.

## 7. Audit boundary and next actions

- **Verified at source:** `server.js` imports/mounts 16 routers; `main.jsx` imports the browser shell/reliability helpers; `App.jsx` registers 11 consoles; selected route-module comments document deliberate limitations.
- **Scanner added in EMS-0017; report surfacing added in EMS-0018; durable report added in EMS-0019:** literal relative import/export/require checks, configured filename-reference search, local Markdown-link reporting and static reachability from backend/web runtime entrypoints. EMS-0019 writes the exact report to [`audits/EMS-0019-reference-audit.md`](audits/EMS-0019-reference-audit.md) and the hosted job summary.
- **Next evidence step:** review the committed EMS-0019 report and manually resolve every dynamic/runtime reference before preparing any rename.
- **Not proven:** dynamic/generated references, runtime reflection, complete browser behaviour or that any file is safe to delete.
- **Next safe naming candidate:** `backend/backend_routes_example.js` → `backend/backend_routes_incidents.js`, only after the full hosted reference matrix and manual dynamic-reference checks are reviewed and every live reference is updated atomically.
