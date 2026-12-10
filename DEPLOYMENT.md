# EMS Deployment and Technical Operations

This is the technical reference for GitHub Actions, Vercel, database roles and deployment safety. The phone-friendly upload process is in [`docs/operations/OWNER_GUIDE.md`](docs/operations/OWNER_GUIDE.md). Current state and open verification are in [`HANDOFF.md`](HANDOFF.md).

> EMS is a development/pilot environment. It is **not approved for real patient or staff information**. Use invented/demo data only.
## 1. Hosted layout

The existing Vercel project uses [`vercel.json`](vercel.json):

- Backend service: Node/Express API; Root Directory `backend/`.
- Web service: React/Vite build and browser application.
- `/api/*` routes to the backend; other paths route to the web service.
- The web app defaults to same-origin `/api` unless `VITE_API_URL` is configured.
- Development URL: <https://ems-delta-indol.vercel.app/>.
A successful `/api/health` response only proves that endpoint responds. It does not prove database readiness, a successful release, a successful production deployment or end-to-end call/assignment behavior.
## 2. One shared application version and deployment

Root `version.json` is the sole application-version authority. `backend/backend_version.js` imports and validates it; `GET /api/version` supplies the same running release to company and platform version displays.

All companies on the shared EMS deployment use the one application tree and the one version deployed from the repository's `main` branch. There are no company-specific version pins, selectable historical versions or parallel runnable releases. `.ems-project.json` is the Protocol v3 registry, not a second application-version file. `releases/EMS-####/` stores receipts and evidence, not standalone applications.

The intended production model is that the existing Vercel project deploys the current `main` source through its Git integration. The Git integration and its production-branch setting are external Vercel project settings and cannot be proven from `vercel.json` or repository source alone. Verify them in Vercel when production status matters: the latest Production deployment's source commit must correspond to current `main`, and live `GET /api/version` must match root `version.json`.

The old Platform Release Manager UI/API and `.github/workflows/deploy-release.yml` historical-version selector are abandoned legacy paths. Do not run, dispatch or use them to select an older release. They remain in the repository only until a separate dependency/configuration review and narrowly scoped removal decision. This does not authorize deleting their source or workflow in a routine update.

## 3. Protected CI and source update pipeline

- `.github/workflows/update-and-setup.yml`: a direct `uploads/*.zip` commit triggers Protocol v3 validation, candidate staging, backend/PostgreSQL/PostGIS tests, web tests and build, optional explicitly declared/approved DDL, then source publication.
- `.github/workflows/ci.yml`: post-publication/backend and web CI.
- `.github/workflows/deploy-release.yml`: legacy/dormant historical-version deployment selector; not part of the normal release path and must not be used.

Workflow files are protected companion files. Do not put them in a routine application ZIP. Normal releases do not use manual **Run workflow**; see the [`Owner Guide`](docs/operations/OWNER_GUIDE.md).
## 4. Database and migration boundaries

- `backend/migrate.js` applies ordered base SQL for a fresh database. Order is load-bearing; do not reorder or casually rewrite historical base migrations.
- `backend/scripts/upgrade.js` and its imported helpers are the existing-schema upgrade path.
- New tenant-owned tables require RLS, established tenant policy, least-privilege grants for `ems_app_runtime`, appropriate update/delete restrictions and integration tests.
- Existing-schema upgrades must be idempotent and tested from the previous schema; run them at least twice in a disposable environment.
- Production DDL is allowed only when the schema-v3 manifest explicitly declares `requires_database: true` and the owner separately approves the exact migration after candidate checks.
- Never reset company-owner/platform-admin accounts during routine application releases.
The API must use the restricted `ems_app_runtime` connection (`DATABASE_URL`). Migration/bootstrap actions use a separate owner connection (`MIGRATION_DATABASE_URL`). Never run ordinary API requests as the DB owner, superuser or a `BYPASSRLS` role.
## 5. Configuration variable names (values remain secret)

The names below are code/configuration references, not confirmation that a secret is currently configured. Never commit or paste secret values.
| Location | Variable | Purpose |
|---|---|---|
| Vercel backend | `DATABASE_URL` | Restricted runtime database connection. |
| Vercel backend | `SESSION_SECRET` | Session signing and current MFA-secret encryption root; rotation needs a planned migration. |
| Vercel backend | `GEOCODE_ENABLED` | Enables server geocoding. |
| Vercel backend | `JWT_PUBLIC_KEY` | Legacy RS256 validation path; normally unset for current password/MFA flow. |
| Vercel backend | `WS_REVALIDATE_MS` | Socket revalidation setting; long-lived sockets are not active on Vercel. |
| Vercel backend | `EMS_RELEASE_GITHUB_APP_ID` | Legacy/dormant Release Manager GitHub App integration; not used to select the shared application version. |
| Vercel backend | `EMS_RELEASE_GITHUB_APP_INSTALLATION_ID` | Legacy/dormant Release Manager App installation setting. |
| Vercel backend | `EMS_RELEASE_GITHUB_APP_PRIVATE_KEY` | Legacy/dormant Release Manager App credential; keep secret until its use is separately retired. |
| Vercel web build | `VITE_API_URL` | Optional API base; defaults to same-origin `/api`. |
| Vercel web build | `VITE_TOMTOM_KEY` | Optional public traffic-map key; browser-visible. |
| GitHub Actions | `MIGRATION_DATABASE_URL` | Migration/owner connection. |
| GitHub Actions | `RUNTIME_DB_PASSWORD` | Initial restricted runtime-role setup. |
| GitHub Actions | `ADMIN_PASSWORD` | Separately approved company-owner setup/reset only. |
| GitHub Actions | `PLATFORM_ADMIN_PASSWORD` | Separately approved platform-admin setup/reset only. |
| GitHub Actions | `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Legacy/dormant manual deployment-workflow credentials; not a per-company version mechanism. |
| CI only | `TEST_DATABASE_URL` | Disposable PostgreSQL + PostGIS integration database. |
| Tests only | `NO_SHIM` | Optional storage shim diagnostic. |
## 6. Development and CI-equivalent checks

CI uses Node.js 26 and PostgreSQL 16 with PostGIS. Follow the lockfiles and commands in [`docs/quality/TESTING_AND_ACCEPTANCE.md`](docs/quality/TESTING_AND_ACCEPTANCE.md).

Fresh local development database setup uses the owner/migration connection and synthetic data. Never rerun fresh-install migrations as an improvised production upgrade.
Backend integration tests may execute `DROP SCHEMA public CASCADE` against `TEST_DATABASE_URL`. Use an empty disposable database only; never production or staging with useful data.
## 7. Runtime notes and readiness limits

- Company users sign in with email/password and mandatory authenticator-app MFA. First sign-in includes MFA setup and recovery codes.
- `SESSION_SECRET` currently has coupled session-signing and MFA encryption responsibilities; key rotation is not a casual configuration change.
- Geocoding uses US Census and OpenStreetMap Nominatim integration paths. Nominatim has usage limits/policy requirements.
- Leaflet assets are loaded from a CDN; route/ETA currently uses the public OSRM demo service. These public services have no production SLA.
- Manual map pinning is an intentional fallback when a geocoder cannot identify an address precisely. The selected coordinate is not proof of postal-address verification.
- Socket.IO support exists for non-Vercel hosting; Vercel uses REST polling. Do not claim push realtime is enabled on the current Vercel deployment.
- Real-data readiness still requires privacy/security hardening, clinical workflow completion, suitable hosting/contracts, independent testing and formal operational review. See [`INVARIANTS.md`](docs/architecture/INVARIANTS.md).
