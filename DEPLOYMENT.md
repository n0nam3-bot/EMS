# EMS Deployment and Operations

This document describes the current public-repository, GitHub Actions and Vercel delivery process. Read [`HANDOFF.md`](HANDOFF.md) before changing deployment, database, release or security behaviour.

> **Important:** The live EMS site remains a development/pilot environment. Use invented/demo data only. It is not approved for real patient or staff information.
## 1. Current hosted layout

The public repository is deployed through the existing Vercel project using [`vercel.json`](vercel.json):
- The `backend` service runs the Express API and uses `backend/` as its Root Directory.
- The `web` service builds and serves the Vite/React app.
- `/api/*` is routed to the backend; other paths are routed to the web app.
- The web app defaults its API base to the same site's `/api` path unless `VITE_API_URL` is configured.
- The current live development site is <https://ems-delta-indol.vercel.app/>; its public health check is <https://ems-delta-indol.vercel.app/api/health>.
A health response confirms only that the endpoint responds. It does **not** prove that a database upgrade completed, that candidate CI passed, that production deployment is current, or that call creation and assignment work end to end.
## 2. Routine source release through GitHub's web UI

The owner works entirely through the GitHub website; local Git is not required. The installed **Protocol v3** workflow watches for a direct `uploads/*.zip` commit to `main` and automatically validates the uploaded package.
1. Confirm the previous **Update and set up** run is complete and there is no other failed/pending ZIP in `uploads/`.
2. Use exactly one schema-v3 package named `EMS-####-<lowercase-title-slug>.zip`. Its `release.archive_filename` must exactly match its filename.
3. Confirm the manifest release ID/sequence, root `version.json`, expected backend `/api/version` and intended release receipt agree. Never reuse an applied sequence.
4. Open the [EMS repository](https://github.com/n0nam3-bot/EMS), then open `uploads/`.
5. Choose **Add file → Upload files**, select the supplied ZIP without renaming it, and commit the upload directly to `main`.
6. Do not extract the archive in GitHub, upload inner files individually, place the ZIP at repository root, create `ems-update.zip`, or click **Run workflow** for a normal release.
7. Open **Actions → Update and set up** and inspect the automatically triggered run for the upload commit. It validates the manifest, archive members, safe paths, file/base SHA-256 values, HANDOFF revision and project registry. It then runs candidate backend/PostGIS tests, web tests and production build before publishing source and metadata.
8. When the updater reports source publication, confirm the new `releases/EMS-####/deployment-receipt.json` and the follow-up **EMS CI** run. A green updater run is not proof of post-publication CI or production deployment.
9. Confirm the production deployment separately. The company About EMS view and platform version panel should match live `GET /api/version`.
The updater accepts one exact pending package at a time. On validation or preflight failure, read the first failed step and preserve the diagnostics. Do not change a manifest/hash to bypass a guard. Remove a failed pending package and commit the deletion before uploading a replacement unless the workflow explicitly supports retrying that exact pending path.
### Workflow files and exceptional dispatch

Files under `.github/workflows/` are protected companion files and do not belong in normal application ZIPs. Workflow installation/cutover is a separate, explicitly documented operation. Manual dispatch of **Update and set up** is limited to retrying the exact pending archive path named in recovery instructions or explicitly approving a manifest-declared database migration. Do not use manual dispatch for routine releases.
## 3. Database migration and upgrade rules
- `backend/migrate.js` applies ordered base SQL files for an empty database. Their order is load-bearing. Do not reorder or casually rewrite existing base migrations.
- `backend/scripts/upgrade.js` is the idempotent upgrade path for an existing installation; dispatch upgrade SQL is imported from `backend/scripts/upgrade_dispatch.js`.
- Any new tenant-owned table must enable RLS, use the established tenant isolation policy, receive explicit least-privilege grants for `ems_app_runtime`, and have update/delete revoked if append-only. Test the upgrade from the previous schema and run the upgrade at least twice.
- Production DDL is applied only when the schema-v3 manifest explicitly declares `requires_database: true` and the owner separately approves that exact migration after candidate tests/build. EMS-0013 declared `requires_database: false`; the EMS-0014 documentation reconciliation also declares `requires_database: false`. Neither release contains SQL/DDL.
- Never use tests or test migrations against a database that contains data you need to preserve.
The database uses two different credentials by design:

- **Migration/owner:** `MIGRATION_DATABASE_URL`, used for schema changes and bootstrap operations.
- **Application runtime:** `DATABASE_URL`, which must connect as the restricted `ems_app_runtime` role. Do not use the database owner, a superuser or a `BYPASSRLS` role for the API; those privileges can bypass tenant isolation.
Do not reset company-owner or platform-admin accounts as part of a routine code release. Account setup/reset is a separate deliberate operational action and must not be smuggled into an application update.
## 4. Required runtime/configuration variable names

These names are documented in the current handoff and source. The repository owner must check the actual Vercel and GitHub configuration; this document does not assert which secrets are currently configured. **Never put secret values in this file, commit them, or paste them into chat.**
| Location | Variable | Purpose / note |
|---|---|---|
| Vercel backend | `DATABASE_URL` | Restricted `ems_app_runtime` connection string. |
| Vercel backend | `SESSION_SECRET` | 32+ random characters; signs sessions and currently also roots MFA-secret encryption. Do not rotate without a migration/re-enrolment plan. |
| Vercel backend | `GEOCODE_ENABLED` | Must be `true` to enable server address search. |
| Vercel backend | `ALLOWED_ORIGIN` | Web app origin used by CORS. |
| Vercel backend | `PG_POOL_MAX` | Optional pool limit; default is 3 on Vercel. |
| Vercel backend | `JWT_PUBLIC_KEY` | Legacy RS256 validation path; normally unset for the current password/MFA sign-in flow. |
| Vercel backend | `WS_REVALIDATE_MS` | WebSocket revalidation interval; long-lived sockets are not active on Vercel. |
| Vercel backend | `EMS_RELEASE_GITHUB_APP_ID` | GitHub App ID for the server-side Release Manager. |
| Vercel backend | `EMS_RELEASE_GITHUB_APP_INSTALLATION_ID` | Repository installation ID for the Release Manager GitHub App. |
| Vercel backend | `EMS_RELEASE_GITHUB_APP_PRIVATE_KEY` | GitHub App PEM private key; value remains secret. |
| Vercel web build | `VITE_API_URL` | Optional API base URL; defaults to the site's own `/api`. |
| Vercel web build | `VITE_TOMTOM_KEY` | Optional public traffic-map key; visible in the browser bundle. |
| GitHub Actions | `MIGRATION_DATABASE_URL` | Direct owner/migration connection. |
| GitHub Actions | `RUNTIME_DB_PASSWORD` | Restricted runtime-role password used only for initial database setup. |
| GitHub Actions | `ADMIN_PASSWORD` | Company-owner password used only for a separately approved company setup/reset. |
| GitHub Actions | `PLATFORM_ADMIN_PASSWORD` | Used only for a separately approved platform-admin creation/reset. |
| GitHub Actions secrets | `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Vercel CLI deployment credentials; values remain secret. |
| CI only | `TEST_DATABASE_URL` | Disposable PostgreSQL 16 + PostGIS test database. |
| Tests only | `NO_SHIM` | Optional storage-shim diagnostic. |
## 5. Local development and tests

The CI workflow currently uses Node.js 26 and PostgreSQL 16 with PostGIS. Use the repository lockfiles and the same supported Node version for local reproduction.

```bash
# Backend
cd backend
npm ci
# Configure DATABASE_URL for the restricted runtime role and
# MIGRATION_DATABASE_URL for the owner/migration role before starting.
npm run dev
```
For a **fresh local database only**, run `npm run migrate` as the migration/owner connection before bootstrapping a synthetic company and owner. Do not rerun the base migration command as an improvised production upgrade; use the existing-schema upgrade path for existing databases.

```bash
# Web app (from repository root)
cd web
npm ci
npm run dev
```

Backend test command (use only a dedicated disposable database):
```bash
cd backend
TEST_DATABASE_URL="postgres://<test-owner>:<test-password>@localhost:5432/<empty-disposable-db>" npm test
```

`npm test` discovers `tests/*.test.js`, runs the backend suites serially and includes tests that rebuild the test schema with `DROP SCHEMA public CASCADE`; test setup may reset the disposable runtime-role password. Never use production, the live database, staging with useful data, or any database you need to preserve.

Web checks:

```bash
cd web
npm test
npm run build
```
The Vitest configuration passes `--no-webstorage` to forked workers on Node 25+ only so jsdom can provide browser storage; Node 22/24 do not receive that flag. CI uses Node 26.
## 6. Sign-in, geocoding and runtime notes
- Company sign-in is email + password, followed by mandatory authenticator-app MFA. First-time sign-in includes MFA setup and recovery codes. Do not tell users to paste a development token into the app as the normal sign-in method.
- `SESSION_SECRET` currently signs sessions and is also the root for encrypting stored MFA secrets. Rotation requires a planned migration and MFA re-enrolment path.
- Set `GEOCODE_ENABLED=true` for server address search. The server uses the US Census geocoder and OpenStreetMap Nominatim. Nominatim has usage limits/policy requirements.
- Leaflet is loaded from a CDN; route/ETA uses the public OSRM demo service. Optional traffic display uses `VITE_TOMTOM_KEY`. These public services have no production SLA.
- Manual pickup/destination pinning is an intentional fallback when a geocoder cannot identify an address precisely. A manually placed coordinate is the dispatcher's selected point, not a postal-address verification.
- Socket.IO support exists for non-Vercel hosting. Vercel runs serverless and does not keep long-lived WebSocket connections; the current deployed UI uses polling. Do not describe the Vercel site as realtime-push enabled.
## 7. Root version JSON and production deployment prerequisite

EMS-0013 published the root `version.json` as the single application-version authority, and `backend/backend_version.js` imports it from outside the backend service's Root Directory. Source publication, candidate preflight and post-publication EMS CI #72 are recorded as successful. The Vercel production deployment and live `/api/version` response remain unverified.

Before deploying/redeploying through the existing Release Manager, verify **Include source files outside of the Root Directory** is enabled for the existing EMS backend service:
1. Open the existing EMS project in Vercel.
2. Open **Settings → Build & Deployment**.
3. Locate the backend service's **Root Directory** settings (`backend/`).
4. Enable **Include source files outside of the Root Directory**.
5. Save the setting.

Do not create another Vercel project. The dashboard value was not observable during this audit. This is a deployment prerequisite, not an upload prerequisite for EMS-0013/EMS-0014. `vercel.json` remains the existing routing configuration.
## 8. Security and real-data readiness

EMS is not ready or approved for real patient/staff information. Among the open readiness gaps are application-layer encryption/key management for patient identifiers, incomplete ePCR signatures/object storage, controlled-substance and protocol workflows, an appropriately contracted/BAA-capable hosting setup, a formal retention/operations plan, independent penetration testing and security/compliance assessment, and dispatch authorization/data-redaction work.
The owner has deferred dispatch permission changes during development. Keep that decision in place for ordinary feature work, but do not treat the present permissions as acceptable for real operations. Before a real-data pilot, the owner must explicitly approve a readiness milestone after technical, legal, security and operational reviews. Until then, use invented data only.
