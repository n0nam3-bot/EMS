# EMS Deployment and Operations

This document describes the current public-repository and GitHub Actions deployment workflow. Read [`HANDOFF.md`](HANDOFF.md) before changing deployment, database or security behaviour.

> **Important:** The live EMS site remains a development/pilot environment. Use invented/demo data only. It is not approved for real patient or staff information.

## 1. Current hosted layout

The public repository is deployed through Vercel using [`vercel.json`](vercel.json):

- The `backend` service runs the Express API.
- The `web` service builds and serves the Vite/React app.
- `/api/*` is routed to the backend; other paths are routed to the web app.
- The web app defaults its API base to the same site's `/api` path unless `VITE_API_URL` is configured.

The current live development site is <https://ems-delta-indol.vercel.app/>. The public health check is <https://ems-delta-indol.vercel.app/api/health>. At the current application-source baseline, the health response includes build marker `14`. A health response confirms that the endpoint responds; it does **not** prove that the database upgrade completed or that call creation and assignment work end to end.

## 2. Routine release through GitHub's web UI

The owner works entirely through the GitHub website; local Git is not required.

1. Open the [EMS repository](https://github.com/n0nam3-bot/EMS).
2. Choose **Add file → Upload files** and upload the supplied `ems-update.zip` at the repository root. The ZIP must contain repo-relative paths directly (for example `HANDOFF.md` or `web/src/...`) and must not have an extra enclosing folder.
3. Commit the ZIP upload to `main`.
4. Open **Actions → Update and set up → Run workflow**.
5. For a routine code/documentation update, leave **Set up / upgrade the database too** enabled. The upgrade script is designed to be re-run safely.
6. **Untick “Create / reset the company owner login”.** This option defaults on. When enabled, it resets the company owner's password to the `ADMIN_PASSWORD` secret, clears lockouts, reactivates the account, and rewrites owner name/email using the workflow inputs. Leave it off for normal releases.
7. Leave the **Platform administrator email** blank unless you are intentionally creating/resetting a separate platform administrator. That address must differ from company-user emails; the platform admin password secret is required when creating one.
8. Run the workflow and wait for every step to finish. It unpacks `ems-update*.zip`, removes the archive, commits the changed files, and pushes to `main`; Vercel then redeploys. When database setup is enabled, it also applies the upgrade and any selected bootstrap action.
9. Open **Actions → EMS CI**. The CI workflow runs after a successful **Update and set up** run. Confirm both backend/PostGIS tests and web tests/build pass.
10. Check <https://ems-delta-indol.vercel.app/api/health>, then perform a small end-to-end smoke test using invented data: sign in, open Dispatch, create a clearly synthetic test call, assign a correctly crewed test unit, and verify the resulting state. Do not use real patient details.

The **Update and set up** workflow pushes source before its database step finishes. A new Vercel deployment may briefly run against the previous schema. Do not use the application or call the release complete until the workflow and subsequent CI have finished successfully and the synthetic smoke test passes.

### Files that are not included in routine ZIPs

GitHub Actions workflow files under `.github/workflows/` must be edited/created directly in GitHub's web editor and supplied separately. Do not put `.github/workflows/*` inside `ems-update.zip`. Do not include unchanged files in the ZIP. The unpack workflow cannot delete or rename repository files; any deletion/rename requires a separately documented manual GitHub-web-UI action.

## 3. Initial database/company setup

The same **Update and set up** workflow supports the initial setup. The owner needs the GitHub Actions secrets configured under **Settings → Secrets and variables → Actions**:

| Secret | Purpose |
|---|---|
| `MIGRATION_DATABASE_URL` | Direct PostgreSQL/Neon connection for the database owner/migration role; use the direct (not pooled) connection. |
| `RUNTIME_DB_PASSWORD` | Password used when creating the restricted `ems_app_runtime` database role. |
| `ADMIN_PASSWORD` | Company owner's sign-in password; the bootstrap requires at least 10 characters. |
| `PLATFORM_ADMIN_PASSWORD` | Separate platform-admin password; required only when a platform-admin email is supplied, and at least 12 characters. |

For a first setup, run the workflow with database setup enabled and company setup enabled. Complete the company name, state, protocol authority, owner's name and email inputs. The workflow applies the base migrations on an empty database, applies the idempotent upgrade, and runs the company/owner bootstrap. For a routine update, turn company setup off as described above.

The database uses two different credentials by design:

- **Migration/owner:** `MIGRATION_DATABASE_URL`, used for schema changes and bootstrap operations.
- **Application runtime:** `DATABASE_URL`, which must connect as the restricted `ems_app_runtime` role. Do not use the database owner, a superuser or a `BYPASSRLS` role for the API; those privileges can bypass tenant isolation.

The bootstrap scripts are `backend/scripts/bootstrap.js` (company and owner) and `backend/scripts/bootstrap_platform.js` (platform administrator). The company owner's first sign-in requires authenticator/MFA setup and recovery-code acknowledgement. Platform administrators sign in through the same sign-in entry point but use a separate platform session.

## 4. Database migration and upgrade rules

- `backend/migrate.js` applies the ordered base SQL files for an empty database. Their order is load-bearing. Do not reorder or casually rewrite existing base migrations.
- `backend/scripts/upgrade.js` is the idempotent upgrade path for an existing installation. The current `Update and set up` workflow runs it on every database-enabled release.
- **All subsequent database DDL belongs in the `UPGRADE_SQL` string in `backend/scripts/upgrade.js`**, with dispatch timeline DDL imported from `backend/scripts/upgrade_dispatch.js` as currently implemented. Do not add a new loose SQL file for the routine update workflow.
- Any new tenant-owned table must enable RLS, use the `tenant_isolation` policy, receive explicit grants for `ems_app_runtime`, and have update/delete revoked if it is append-only. Test the upgrade from the previous schema and run the upgrade at least twice.
- Never use test migrations or test setup against a database that contains data you need to preserve.

## 5. Required runtime/configuration variable names

These names are documented in the current handoff and source. The repository owner must check the actual Vercel and GitHub configuration; this document does not assert which secrets are currently configured. **Never put secret values in this file, commit them, or paste them into chat.**

| Location | Variable | Purpose / note |
|---|---|---|
| Vercel backend | `DATABASE_URL` | Restricted `ems_app_runtime` connection string. |
| Vercel backend | `SESSION_SECRET` | 32+ random characters; signs sessions and currently also roots MFA-secret encryption. Do not rotate without a migration/re-enrolment plan. |
| Vercel backend | `GEOCODE_ENABLED` | Must be `true` to enable server address search. |
| Vercel backend | `ALLOWED_ORIGIN` | Web app origin used by CORS. |
| Vercel backend | `PG_POOL_MAX` | Optional pool limit; default is 3 on Vercel. |
| Vercel backend | `JWT_PUBLIC_KEY` | Legacy RS256 validation path; normally unset for the current password/MFA sign-in flow. |
| Vercel backend | `WS_REVALIDATE_MS` | WebSocket revalidation interval; long-lived sockets are not used on Vercel. |
| Vercel web build | `VITE_API_URL` | Optional API base URL; defaults to the site's own `/api`. |
| Vercel web build | `VITE_TOMTOM_KEY` | Optional public traffic-map key; it is visible in the browser bundle. |
| GitHub Actions | `MIGRATION_DATABASE_URL` | Direct owner/migration connection. |
| GitHub Actions | `RUNTIME_DB_PASSWORD` | Restricted runtime-role password used on initial DB setup. |
| GitHub Actions | `ADMIN_PASSWORD` | Company-owner password used only when company setup/reset is selected. |
| GitHub Actions | `PLATFORM_ADMIN_PASSWORD` | Used only when platform-admin creation/reset is selected. |
| CI only | `TEST_DATABASE_URL` | Disposable PostgreSQL 16 + PostGIS test database. |

## 6. Local development and tests

The CI workflow currently uses Node.js 26. PostgreSQL 16 with PostGIS is the CI database version. For local reproduction, use the repository's lockfiles and scripts:

```bash
# Backend
cd backend
npm ci
# Configure DATABASE_URL for the restricted runtime role and
# MIGRATION_DATABASE_URL for the owner/migration role before starting.
npm run dev
```

For a **fresh local database only**, run `npm run migrate` as the migration/owner connection before bootstrapping a synthetic company and owner. Do not rerun the base migration command as an improvised production upgrade; use `node scripts/upgrade.js` for the existing schema, as the deployment workflow does.

```bash
# Web app (from repository root)
cd web
npm ci
npm run dev
```

Backend test command:

```bash
cd backend
TEST_DATABASE_URL="postgres://<test-owner>:<test-password>@localhost:5432/<empty-disposable-db>" npm test
```

`npm test` automatically discovers `tests/*.test.js`, runs test files serially, and applies a 120-second per-test timeout. **The integration tests destroy/rebuild the test schema (`DROP SCHEMA public CASCADE`) and may reset the test runtime-role password.** Use only a dedicated disposable test database. Never use production, the live database, or a database containing information you care about.

Web checks:

```bash
cd web
npm test
npm run build
```

The Vitest configuration passes `--no-webstorage` to forked workers on Node 25+ only, so jsdom can provide the browser storage globals; Node 22/24 do not receive that flag. The CI workflow currently tests with Node 26.

## 7. Sign-in, geocoding and runtime notes

- Company sign-in is email + password, followed by mandatory authenticator-app MFA. First-time sign-in includes MFA setup and recovery codes. Do not tell users to paste a development token into the app as the normal sign-in method.
- `SESSION_SECRET` currently signs sessions and is also the root for encrypting stored MFA secrets. Rotation requires a planned migration and MFA re-enrolment path.
- Set `GEOCODE_ENABLED=true` for server address search. The server uses the US Census geocoder and OpenStreetMap Nominatim. Nominatim has usage limits/policy requirements.
- Leaflet is loaded from a CDN; route/ETA uses the public OSRM demo service. Optional traffic display uses `VITE_TOMTOM_KEY`. These public services have no production SLA.
- Manual pickup/destination pinning is an intentional fallback when a geocoder cannot identify an address precisely. A manually placed coordinate is the dispatcher's selected point, not a postal-address verification.
- Socket.IO support exists for non-Vercel hosting. Vercel runs serverless and does not keep long-lived WebSocket connections; the current deployed UI uses polling. Do not describe the Vercel site as realtime-push enabled.

## 8. Security and real-data readiness

EMS is not ready or approved for real patient/staff information. Among the open readiness gaps are application-layer encryption/key management for patient identifiers, incomplete ePCR signatures/object storage, controlled-substance and protocol workflows, an appropriately contracted/BAA-capable hosting setup, a formal retention/operations plan, independent penetration testing and security/compliance assessment, and the dispatch authorization/data-redaction work.

The owner has deferred dispatch permission changes during development. Keep that decision in place for ordinary feature work, but do not treat the present permissions as acceptable for real operations. Before a real-data pilot, the owner must explicitly approve a readiness milestone after the technical, legal, security and operational reviews. Until then, use invented data only.
