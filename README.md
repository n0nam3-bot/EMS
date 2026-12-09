# EMS Dispatch & Operations Platform

EMS is a multi-tenant dispatch, field-operations and electronic patient-care-record (ePCR) application for ground ambulance agencies. The current implementation uses a React/Vite web app, a Node/Express API and PostgreSQL with PostGIS. Company data isolation is enforced in PostgreSQL with row-level security (RLS), not by filtering data in the browser.

> **Development status:** EMS is an evolving product foundation. It is **not approved for real patient or staff information**. Use invented/demo data only. The long-term goal is to support real patient and staff information only after the security, privacy, clinical, hosting and operational readiness work is completed and explicitly approved.

**Repository:** <https://github.com/n0nam3-bot/EMS>  
**Live development site:** <https://ems-delta-indol.vercel.app/>  
**Project operating record:** [`HANDOFF.md`](HANDOFF.md)

## What is in the application

The signed-in app has eleven role-filtered screen destinations after EMS-0004 is applied. A person with multiple roles can see more than one screen. Navigation is a usability filter only; it is not an authorization boundary.

| Screen | Purpose in the current application |
|---|---|
| Dispatch | Incident/call queue, call intake, address search and manual map pinning, unit assignment and call lifecycle actions. |
| OPS | Unit crewing, staffing and operational vehicle assignment. |
| Schedule | Agency shift scheduling and personal schedule views. |
| Field Unit | Crew-facing unit/call view, status and location reporting. |
| ePCR | Patient-care charting for the clinical fields currently implemented. |
| QA/QI | Clinical chart review and return/approval workflow. |
| Reports | Operational and response reporting. |
| Audit Trail | Read-only audit log search, filtering, cursor paging and per-tenant hash-chain verification for compliance officers and read-only auditors. |
| Compliance | Certifications, inspections/fleet-related compliance and review tools. |
| Team | Personnel, units and related administration. |
| Platform | Separate platform-administrator company/account management. |

The code also contains API areas for incidents, units, location/geocoding, fleet, inspections, facilities, scheduling, QA, ePCR, compliance, reports, audit and platform administration. The presence of a route or screen does not mean every planned workflow is complete; known gaps are tracked in [`HANDOFF.md`](HANDOFF.md).

## Authentication and tenant separation

Company users sign in with an email address and password, then complete mandatory authenticator-app MFA. On first sign-in, the user completes authenticator setup and receives recovery codes before entering the application. Passwords are hashed with scrypt. Platform administrators use a separate session and Platform screen.

The database is authoritative for the current user, company and roles. Company-owned records are scoped to a tenant through transaction-local context and PostgreSQL RLS. The API must connect using the restricted `ems_app_runtime` role; migration/bootstrap tasks use the separate database-owner connection. Never run the API as the database owner, superuser or a `BYPASSRLS` role.

## Repository layout and source-of-truth files

| Path | Purpose |
|---|---|
| `HANDOFF.md` | Current operating record: rules, architecture invariants, known issues, decisions, roadmap, release evidence and continuation instructions. Read it before making changes. |
| `AGENTS.md` | Permanent AI engineering and safety rules. |
| `PROJECT_MAP.md` / `project-map.json` | Human-readable and machine-readable map of important source files and feature ownership. |
| `version.json` | Sole application-version authority (`version`, `sequence`, and independent `backend_build`). |
| `.ems-project.json` | Protocol-v3 project/release/HANDOFF registry. Preserve and merge it; it is not a second application-version authority. |
| `backend/` | Express API, database access, migrations/upgrades, bootstrap scripts and PostgreSQL integration tests. |
| `web/` | React/Vite application, consoles, appearance enhancements and browser tests. |
| `releases/EMS-####/` | Release metadata and evidence only, not duplicate runnable application trees. |
| `uploads/` | Temporary inbox for one schema-v3 `EMS-####-<lowercase-title-slug>.zip` package at a time. |
| `.github/workflows/update-and-setup.yml` | Protected Protocol-v3 upload validator, candidate-preflight and publication workflow. |
| `.github/workflows/ci.yml` | Backend/PostGIS tests plus web tests and production build. |
| `.github/workflows/deploy-release.yml` | Protected production deployment workflow used by the existing Release Manager. |
| `vercel.json` | Routes `/api/*` to the backend service and other paths to the web service. |

`main` contains one active application source tree. Older releases are not kept as parallel runnable application snapshots. Root `version.json` feeds `backend/backend_version.js`, public `GET /api/version`, and the company/platform version panels. The archive filename, manifest release ID/sequence, `version.json`, backend response and deployment receipt must agree.

## Development and verification

The GitHub Actions CI workflow is the authoritative repeatable verification path:

- Backend tests run on Node.js 26 against a disposable PostgreSQL 16 + PostGIS service.
- The backend test command discovers `backend/tests/*.test.js` automatically and runs files serially with a per-test timeout.
- Web tests run with Vitest. The Vite test configuration disables Node's built-in Web Storage inside forked workers on Node 25+ so jsdom can provide browser `localStorage` and `sessionStorage.
- The web job runs `npm test` and then `npm run build`.
- The EMS-0013 source adds tests to keep root version authority and the repository path map consistent.

Do not infer a current CI result from an older green run. Check the Actions run for the commit being evaluated. Backend integration tests rebuild the test database schema (`DROP SCHEMA public CASCADE`) and may reset the test runtime-role password. Set `TEST_DATABASE_URL` to a dedicated disposable PostgreSQL/PostGIS database only. Never point tests at production, staging with useful data, or any database you need to preserve.

## Current limits and readiness boundary

The following are material gaps, not optional polish:

- Dispatch incident and some unit-status authorization is broader than the intended final role policy. The owner has explicitly deferred permission changes while the product is in development; no final dispatch permission matrix is approved. This must be resolved before an operational pilot or real data.
- Incident reads can expose patient/contact fields more broadly than the future policy should allow.
- Patient-identifying fields do not yet have the required application-layer encryption/key-management design. ePCR signatures and secure object storage, controlled-substance chain-of-custody workflows, protocol-document workflows and other clinical schema/workflow elements remain incomplete.
- Hosting has not been confirmed as suitable for regulated patient data; a BAA-capable arrangement, independent penetration test and formal security/compliance readiness assessment remain outstanding.
- `SESSION_SECRET` currently serves both session signing and the root for stored MFA-secret encryption. Safe independent MFA-key rotation needs a versioned key design.
- The browser session is stored in `localStorage`; browser script access and security headers/CSP need further hardening.
- Vercel uses polling; long-lived Socket.IO connections are not active there. Public map tiles, geocoding and OSRM routing are interim services without a production SLA.
- Dark/Light appearance and New Call expand/restore controls are visible in the live UI, per owner confirmation. Full interaction, responsive-layout and cross-console appearance QA remains open. Appearance preferences are stored per user in that browser and are not synced across devices.

Do not enter real patient or staff information in the live site, repository, issues, CI logs, screenshots or chat until the readiness work is complete and the owner explicitly approves that milestone. See the **Known Issues** and **Roadmap** sections in [`HANDOFF.md`](HANDOFF.md).
