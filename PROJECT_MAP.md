# EMS Project Map

This is the human navigation map for the repository. It explains **where to look and which file owns what**. The companion [`project-map.json`](project-map.json) is the machine-checked list of critical paths and feature-to-file relationships. Keep both maps aligned whenever paths or ownership change.

## 1. Repository at a glance

| Location | Responsibility | What belongs here |
|---|---|---|
| `backend/` | API and data services | Express server, authentication, database access, domain routes, migrations, upgrade/bootstrap scripts and integration tests. |
| `web/` | Browser application | React app shell, shared API client, role-specific consoles, maps, appearance and browser tests. |
| `docs/` | Human product/engineering manuals | Product intent, architecture, feature context, decisions, operations, quality and roadmap. |
| `scripts/` | Repository maintenance | Path-map and documentation validation helpers. |
| `.github/workflows/` | Protected automation | Upload validation/publication, continuous integration and production deployment. Do not include these files in routine update ZIPs. |
| `uploads/` | Temporary update inbox | Exactly one pending schema-v3 release ZIP at a time, uploaded directly by the owner. |
| `releases/EMS-####/` | Release evidence | Manifest, changelog, receipt and explicitly justified audit backup. Not a second application tree. |

## 2. Root files and authority

| File | Responsibility | Do not use it for |
|---|---|---|
| `README.md` | Project introduction and navigation for humans. | Detailed release procedures or current chat state. |
| `AGENTS.md` | Permanent AI engineering, safety and release rules. | A chronological status log. |
| `HANDOFF.md` | Concise current project state, verified evidence, decisions and next actions. | A full copy of every manual or every historical conflict. |
| `version.json` | Sole application version (`version`, `sequence`, `backend_build`). | Protocol registry state. |
| `.ems-project.json` | Protocol v3 project/release/HANDOFF registry and generated release history. | A second app version authority or hand-written replacement snapshot. |
| `PROJECT_MAP.md` | Human-readable ownership and navigation. | Machine validation input. |
| `project-map.json` | Machine-readable critical paths and feature path associations. | Human onboarding. |
| `DEPLOYMENT.md` | Technical Vercel, CI, database and runtime operations reference. | The owner's mobile upload walkthrough. |
| `vercel.json` | Vercel routing/build configuration. | Application feature logic. |

## 3. Backend ownership

| File/path | Responsibility |
|---|---|
| `backend/server.js` | Express application entry point and route/service wiring. |
| `backend/backend_db.js` | PostgreSQL connection, transaction and tenant context patterns. |
| `backend/backend_auth.js` | Company/platform authentication and session-related API logic. |
| `backend/backend_mfa.js` | Authenticator MFA and recovery-related logic. |
| `backend/backend_dispatch.js` | Dispatch domain/service behaviour. |
| `backend/backend_geocode.js` | Address/geocoding integration. |
| `backend/backend_routes_example.js` | **Despite its misleading name, this is real application route code**, including incident/call lifecycle, assignment and mutual-aid areas. Do not treat it as a sample or safe-to-delete file. A rename is a Phase 2 task after all imports and references are traced. |
| `backend/backend_routes_reports.js` | Reports and audit-related route ownership. |
| `backend/backend_routes_admin.js` | Company administration and personnel-related endpoints. |
| `backend/backend_routes_units.js` | Unit, crew and operational endpoints. |
| `backend/backend_routes_platform.js` | Platform-administration endpoints. |
| `backend/backend_version.js` | Reads and validates root `version.json`; powers `/api/version`. |
| `backend/platform_release_manager.js` | Server-side Release Manager integration and release/deployment coordination. |
| `backend/migrate.js` | Ordered base migrations for a fresh database. Order is load-bearing. |
| `backend/migrations/` | Versioned SQL schema changes. Do not rewrite historical migrations casually. |
| `backend/scripts/` | Existing-schema upgrade and bootstrap utilities. Read each script before using it; some operations are deliberately privileged/destructive. |
| `backend/tests/` | Backend unit/integration tests. PostgreSQL/PostGIS tests require a disposable database. |
| `backend/README.md` | Backend-specific setup, role and test guidance. |

## 4. Web ownership

| File/path | Responsibility |
|---|---|
| `web/src/App.jsx` | Application shell, session-aware navigation and console composition. |
| `web/src/api.js` | Shared browser API client. |
| `web/src/components/ems_version.jsx` | Company About EMS and shared platform version presentation. |
| `web/src/components/release_manager.jsx` | Platform Release Manager interface. |
| `web/src/consoles/dispatch_console.jsx` | Dispatch screen and call queue. |
| `web/src/consoles/call_form.jsx` | New/edit call intake form. |
| `web/src/consoles/map_kit.jsx` | Map, address selection and map interaction helpers. |
| `web/src/consoles/team_console.jsx` | Personnel, unit and team administration UI. |
| `web/src/consoles/ops_console.jsx` | Unit crewing and operations UI. |
| `web/src/consoles/schedule_console.jsx` | Schedule UI. |
| `web/src/consoles/reports_console.jsx` | Reports UI. |
| `web/src/appearance_preferences.js` / `appearance.css` | Theme preference and shared appearance rules. |
| `web/src/appearance_light_fixes.css` | Supplemental Light-mode override stylesheet. Its selectors/imports should be audited during Phase 2 before consolidation or removal. |
| `web/src/EMSChromeEnhancements.jsx` | Application-shell enhancement module; inspect imports/callers before refactoring. |
| `web/src/DispatchReliability.jsx` and `dispatch_reliability.js` | Dispatch freshness/reliability UI and supporting logic. |
| `web/src/__tests__/` | Browser/component regression tests, including version visibility. |
| `web/vite.config.js` | Vite build and Vitest configuration. |

## 5. Documentation ownership

Start at [`docs/README.md`](docs/README.md). Its pages have one job each:

| Document | What it owns |
|---|---|
| `docs/product/PRODUCT_OVERVIEW.md` | Product purpose, user groups, screen scope and readiness boundary. |
| `docs/architecture/SYSTEM_OVERVIEW.md` | System components, request/data flow, deployment and trust boundaries. |
| `docs/architecture/INVARIANTS.md` | Non-negotiable architecture, tenant, privacy and release safety rules. |
| `docs/decisions/` | Accepted decisions and their rationale/consequences. |
| `docs/features/` | Detailed workflows and acceptance requirements for individual features. |
| `docs/operations/OWNER_GUIDE.md` | Phone-friendly one-ZIP owner procedure. |
| `docs/operations/UPDATE_PROCESS.md` | Short pointer to the canonical owner and technical runbooks; not a duplicate manual. |
| `docs/quality/TESTING_AND_ACCEPTANCE.md` | Reproducible checks, test safety and acceptance evidence. |
| `docs/roadmap/ROADMAP.md` | Priorities and the evidence needed to close each item. |
| `docs/history/` | Historical documentation that is no longer current but remains useful for context. |

## 6. Workflow ownership

| File | Trigger/purpose |
|---|---|
| `.github/workflows/update-and-setup.yml` | Protected Protocol v3 validator, candidate preflight and source publication. |
| `.github/workflows/ci.yml` | Backend/PostgreSQL/PostGIS tests plus web tests and production build. |
| `.github/workflows/deploy-release.yml` | Protected production deployment invoked through the existing Release Manager process. |

Workflow files are separate protected companions. Never put them in a normal application ZIP.

## 7. Change-control rules for paths

1. Verify current `main` and read the complete file at the immutable base SHA.
2. Search imports, dynamic imports, tests, scripts, workflow strings and Markdown links before renaming/moving a file.
3. Update the source, both project maps, tests and documentation references in one package.
4. Run `node scripts/check-project-map.mjs` and the backend project-map regression test.
5. Do not delete a file solely because it has an old, generic or misleading name. Phase 2 will produce a dependency-backed rename/remove plan before any such change.
