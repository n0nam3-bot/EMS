# EMS Backend — Express API and PostgreSQL

This folder contains the EMS Node/Express API, PostgreSQL/PostGIS access layer, base migrations, idempotent upgrades, bootstrap scripts and integration tests. The current API is used by the React application described in the repository-root [`README.md`](../README.md).

> **Development status:** The backend is not approved for real patient or staff information. Use invented data only. See the root [`HANDOFF.md`](../HANDOFF.md) for security constraints, known authorization gaps and the roadmap.

## 1. Runtime and commands

The backend package is an ES module. Current scripts in `package.json`:

| Command | Purpose |
|---|---|
| `npm start` | Start `server.js` with Node. |
| `npm run dev` | Start the server with nodemon. |
| `npm run migrate` | Apply the ordered base migrations to a fresh database and create/configure the restricted application role. |
| `npm test` | Discover and run every `tests/*.test.js` file serially, with a 120-second per-test timeout. |

Install dependencies with `npm ci`. The application needs PostgreSQL with PostGIS. CI currently runs Node.js 26 and PostgreSQL 16 + PostGIS.

For a fresh local database, configure the migration-owner and runtime database connections, run `npm run migrate`, then bootstrap an invented test company and owner. For an existing installation, use the idempotent upgrade path (`node scripts/upgrade.js`) rather than treating the base migration command as a routine release upgrade. The repository's GitHub **Update and set up** workflow performs this sequence for the hosted deployment; see [`DEPLOYMENT.md`](../DEPLOYMENT.md).

## 2. Database roles and tenant isolation

Two database credentials have different purposes:

- `MIGRATION_DATABASE_URL`: direct owner/migration connection for schema changes and bootstrap operations.
- `DATABASE_URL`: restricted `ems_app_runtime` connection used by the API.

The API must not connect as the owner, a superuser or a role with `BYPASSRLS`. Table owners and privileged roles can bypass RLS. The server checks that company-data isolation is enforced and fails closed when it detects an unsafe role/schema configuration.

`backend_db.js` provides the pool and `withTenant()`. Tenant and acting-user context is set transaction-locally so pooled connections cannot carry one request's tenant context into another request. Company data is protected by PostgreSQL row-level security and the `tenant_isolation` policy. Do not substitute frontend filtering or trust a client-supplied tenant ID for this boundary.

Authentication must establish the user's company before company-owned data is queried. The database remains authoritative for whether the user and tenant are active and for the user's current roles. A role or active-state change is therefore checked on requests, rather than waiting for the browser's session token to expire.

## 3. Sign-in and session flow

Current company sign-in is built into the API; the old development-token instructions in earlier versions of this README are obsolete as a normal user flow.

1. `POST /auth/login` accepts the email/password pair and returns a short-lived challenge.
2. On first sign-in, the user completes `POST /auth/mfa/setup`, confirms the authenticator code through `POST /auth/mfa/enable`, and receives recovery codes.
3. Subsequent sign-ins use `POST /auth/mfa/verify` with the challenge and authenticator code (or the supported recovery path).
4. `GET /auth/me` returns the current signed-in company-user context.

Passwords use scrypt. Authenticator secrets are encrypted before storage; `SESSION_SECRET` currently signs HS256 sessions and is also the root for the MFA-secret encryption. Do not rotate it casually: a future independent, versioned `MFA_ENCRYPTION_KEY` and migration/re-enrolment plan is still required. Platform administrators use a separate platform session and are not granted incident/chart read access by virtue of being platform admins.

The browser currently stores the session under `localStorage["ems:session"]`. This is a known session-hardening concern; review CSP/security headers and a safer cookie/session design without breaking MFA or the current application flow.

## 4. API areas

`server.js` mounts the route modules under `/api`. The current route areas include:

| Module / area | Responsibility |
|---|---|
| `backend_routes_auth.js` | Password login, MFA setup/enable/verify, current-user context and password/session operations. |
| `backend_routes_platform.js` | Separate platform-administrator operations and company/account management. |
| `routes/incidents.routes.js` | Incident/call lifecycle, assignments and mutual aid (canonical after EMS-0023); `backend_routes_example.js` remains a compatibility re-export. |
| `backend_routes_admin.js` | Company administration, personnel and staffing-related operations. |
| `backend_routes_qa.js` | QA/QI chart review actions. |
| `routes/inspections.routes.js` | Inspection-related operations (canonical after EMS-0031); `backend_routes_inspections.js` remains a compatibility re-export. |
| `routes/facilities.routes.js` | Saved facility operations (canonical after EMS-0030); `backend_routes_facilities.js` remains a compatibility re-export. |
| `routes/schedule.routes.js` | Schedule and shift operations (canonical after EMS-0026); `backend_routes_schedule.js` remains a compatibility re-export. |
| `routes/fleet.routes.js` | Vehicle/fleet operations (canonical after EMS-0024); `backend_routes_fleet.js` remains a compatibility re-export. |
| `backend_routes_reports.js` | Operational and response reporting. |
| `backend_routes_location.js` | Unit location reporting and geocoding. |
| `routes/units.routes.js` | Unit listing and status operations (canonical after EMS-0027); `backend_routes_units.js` remains a compatibility re-export. |
| `routes/compliance.routes.js` | Compliance/certification-related operations (canonical after EMS-0029); `backend_routes_compliance.js` remains a compatibility re-export. |
| `backend_routes_pcr.js`, `backend_routes_pcr_detail.js` | ePCR charts and clinical detail operations. |
| `backend_routes_audit.js` | Audit-log search and verification. |

`GET /health` and `GET /api/health` are public health routes. The current source health marker is build `20`. A healthy response does not prove the database has completed its upgrade or that an end-to-end dispatch workflow is functioning.

The `/auth/*` challenge flow is intentionally accessible before a session exists. Company data routes require a company session; platform routes require the separate platform session. Inspect the exact route and helper guards before changing access. Do not assume that the screen menu is the authorization policy.

## 5. Database schema and upgrade rules

`migrate.js` applies the base SQL files in a fixed order:

1. `ems_dispatch_core_schema.sql`
2. `epcr_clinical_schema.sql`
3. `protocol_reference_schema.sql`
4. `mutual_aid_schema.sql`
5. `multi_unit_incidents_schema.sql`
6. `crew_seat_role_schema.sql`
7. `pcr_finalization_schema.sql`
8. `audit_schema.sql`

The order is load-bearing. Base migrations are for creating a fresh database; do not reorder, rename or casually edit shipped migrations to make a later release work.

For subsequent schema changes, add idempotent DDL to `UPGRADE_SQL` in `scripts/upgrade.js`. Dispatch timeline DDL is imported from `scripts/upgrade_dispatch.js`. The `Update and set up` workflow runs `node scripts/upgrade.js` against the existing database on database-enabled releases.

Any new table with `tenant_id` must:

- enable row-level security and apply the `tenant_isolation` policy;
- be included in the explicit grants for `ems_app_runtime`;
- have `UPDATE`/`DELETE` revoked from the runtime role if the table is append-only;
- be tested by upgrading a database from the previous release, running the new upgrade at least twice, and exercising the API using the restricted runtime role.

The integration tests may grant permissions broadly during their setup, so passing tests alone do not prove that the production role grants are correct. Verify the actual grants and RLS policy.

## 6. Test suite and CI

Run backend tests only against a dedicated disposable PostgreSQL/PostGIS database:

```bash
TEST_DATABASE_URL="postgres://<test-owner>:<test-password>@localhost:5432/<empty-disposable-db>" npm test
```

The current script is:

```bash
node --test --test-concurrency=1 --test-timeout=120000 tests/*.test.js
```

The shell expands `tests/*.test.js` into explicit file paths. Tests run serially because multiple integration suites recreate the public schema. **The test setup uses `DROP SCHEMA public CASCADE` and may reset the cluster-level `ems_app_runtime` password.** Never set `TEST_DATABASE_URL` to a production, staging-with-data, or otherwise valuable database.

The repository's `.github/workflows/ci.yml` provides:

- a backend job with PostgreSQL 16 + PostGIS, `npm ci` and `npm test`;
- a web job with Node.js 26, `npm ci`, `npm test` and `npm run build`;
- push/PR/manual triggers and a `workflow_run` trigger after a successful **Update and set up** run. ZIP-only uploads and edits to `ci.yml` itself are ignored by push/PR triggers so CI tests the unpacked source rather than the ZIP upload commit.

The Vitest 2/jsdom configuration in `web/vite.config.js` passes Node's `--no-webstorage` option to forked workers only when Node major version is 25 or newer. This allows jsdom to install its `window.localStorage`/`sessionStorage` globals; Node 22/24 do not receive the flag. This is test-runner compatibility configuration, not a production authentication change.

The owner reported that the corrected CI run passed backend/PostGIS tests, web tests and the production build on 2026-12-04. Exact run totals were not supplied. This is owner-reported CI evidence, not a claim that this documentation update reran the test suite.

## 7. Audit, realtime and geocoding notes

- Audited writes include actor/action/record/time and changed-column metadata; patient values should not be copied into audit details. Incident/chart reads and refused actions are also audited in the current implementation. The hash chain has known limitations, including no external anchor for the newest entry and no complete coverage of every read/ping.
- Unit status and dispatch polling are the current deployed update model. Socket.IO code exists for non-Vercel hosting, but long-lived WebSocket connections are not active on Vercel. Do not claim the live site has realtime push.
- `GEOCODE_ENABLED=true` enables server address search. The current geocoder uses the US Census service and OpenStreetMap Nominatim. Manual pinning is available when address search cannot find an exact address. A manually selected point is not an independently verified postal address.
- The map uses Leaflet from a CDN; route/ETA uses the public OSRM demo service. Optional traffic display uses `VITE_TOMTOM_KEY`. These public/free services do not provide a production SLA.

## 8. Known backend gaps and safety boundary

The following remain important and must not be hidden by broad “tested” or “production-ready” claims:

- The owner deferred dispatch permission changes during development. Known source-level gaps remain around who can perform incident lifecycle actions and who can receive patient/contact fields. No final dispatch permission matrix has been approved. Do not change the matrix as part of unrelated work; resolve it before a real-data pilot.
- Patient-identifying fields lack the required application-layer encryption/key-management solution. The Patient tab deliberately does not sync those values.
- ePCR still has schema/workflow gaps, including signature capture/secure object storage, parts of the clinical history, controlled-substance chain of custody, protocol-document handling and other unfinished fields.
- Audit retention, external hash anchoring and complete event coverage are not finished.
- A versioned, independent `MFA_ENCRYPTION_KEY` is not implemented.
- Browser sessions are stored in localStorage; stronger CSP/security headers and request rate limiting need review.
- The product has not had an independent penetration test or formal security/compliance/operational readiness assessment, and BAA-capable hosting has not been confirmed.

Use invented/demo data only. Do not add real patient/staff details to tests, fixtures, screenshots, issue reports, CI logs, repository files or chat. The long-term goal of supporting real information does not mean the current system is authorized to store it.
