# EMS System Overview

This document describes the current high-level component boundaries. It is not a substitute for reading the owning source files before making a change; see [`PROJECT_MAP.md`](../../PROJECT_MAP.md).
## 1. Main components
| Layer | Technology/current role | Primary repository location |
|---|---|---|
| Browser application | React + Vite; role-filtered consoles, shared components, browser API client | `web/` |
| API service | Node.js + Express; authenticated endpoints and domain routes | `backend/server.js` and `backend/` |
| Data store | PostgreSQL + PostGIS; operational state, tenant context and spatial queries | `backend/backend_db.js`, `backend/migrations/` |
| Source version | Root JSON read by backend and surfaced through the API | `version.json`, `backend/backend_version.js` |
| Source update automation | Validates a schema-v3 ZIP, preflights candidate and publishes one live source tree | `.github/workflows/update-and-setup.yml` |
| Continuous integration | Backend/PostGIS tests and web tests/build | `.github/workflows/ci.yml` |
| Production deployment | One shared application deployment; expected to track the current `main` source in the existing Vercel project | Existing Vercel project, `vercel.json`, `DEPLOYMENT.md` |
| Legacy release selection | Abandoned/dormant Release Manager UI/API and historical-version deployment workflow; not used for normal updates or version selection | `backend/platform_release_manager.js`, `web/src/components/release_manager.jsx`, `.github/workflows/deploy-release.yml` |
| Hosting/routing | Existing Vercel project and route configuration | `vercel.json`, `DEPLOYMENT.md` |
## 2. Request and data flow
1. The user interacts with the React application in the browser.
2. Shared browser API code calls the Express API.
3. The server derives authenticated user, company and role context from its trusted session/database flow.
4. Tenant-owned database operations run with the restricted runtime database role and transaction-local tenant context.
5. PostgreSQL row-level security remains the data isolation boundary. The browser must never be trusted to enforce tenant access by filtering records.
6. The API returns data to the UI; the UI is a presentation and interaction layer, not the source of operational truth.
## 3. Identity and tenant boundaries

Company sign-in uses email/password and mandatory authenticator-app MFA. Platform administration uses a separate session and administrative surface. The exact authorization behavior must be checked in current backend routes and tests; do not infer permission from navigation visibility.
The API runtime uses the restricted `ems_app_runtime` role. Migration/bootstrap operations use a separate owner/migration connection. Never run ordinary application requests as a database owner, superuser or `BYPASSRLS` role.
## 4. Version, release and deployment boundaries
- `version.json` is the only application-version source.
- `backend/backend_version.js` imports and validates it.
- `GET /api/version` is the API read model consumed by company and platform version displays.
- Every company on the shared deployment runs the same application version. Application releases are not selected or pinned per company.
- `.ems-project.json` stores Protocol v3 project/release/HANDOFF continuity metadata; it is not a second product-version source.
- `uploads/` is a temporary one-package inbox.
- `releases/EMS-####/` holds manifests, receipts and specifically justified backup/evidence files. It must not contain parallel runnable app versions.
- Source publication, candidate preflight, post-publication CI, Vercel Production deployment and live version confirmation are separate states. Confirm the existing Vercel Production deployment's source commit and live `/api/version`; do not use the abandoned Release Manager selector.
## 5. Vercel runtime notes

The existing Vercel configuration routes `/api/*` to the backend and other paths to the web service. The backend service uses `backend/` as its Root Directory, while the canonical version JSON is at repository root. Before deploying/redeploying a build that imports that file, verify the Vercel setting **Include source files outside of the Root Directory** for the existing backend service. Do not create a second Vercel project. The active Git integration and production-branch setting are external Vercel project configuration; repository source alone does not verify them.
Vercel does not provide the long-lived process behavior needed by the existing Socket.IO server code. The deployed app currently uses REST polling; do not describe the Vercel service as realtime push enabled. Any future realtime transport must remain metadata-only invalidation, with authenticated REST/database reads authoritative.
## 6. Change impact checklist

Before changing a component, identify:
- Its owning backend route/service and UI component.
- Its database tables, migrations, RLS policy and runtime grants, if any.
- Its authentication/role and tenant boundaries.
- Its API callers, shared models and side effects.
- Its audit/event behavior and retry/idempotency semantics.
- Its tests, map entries, docs and release/deployment impact.
For non-trivial changes, record a small architecture decision when the ownership or integration boundary changes. Preserve the invariants in [`INVARIANTS.md`](INVARIANTS.md).
