# EMS Dispatch & Operations Platform

EMS is a multi-tenant dispatch, field-operations and electronic patient-care-record (ePCR) application for ground ambulance agencies. The current implementation uses a React/Vite web app, a Node/Express API and PostgreSQL with PostGIS. Company data isolation is enforced in PostgreSQL with row-level security (RLS), not by filtering data in the browser.

> **Development status:** EMS is an evolving product foundation. It is **not approved for real patient or staff information**. Use invented/demo data only. The owner’s long-term goal is to support real patient and staff information after the security, privacy, clinical, hosting and operational readiness work is completed and explicitly approved.

**Repository:** <https://github.com/n0nam3-bot/EMS>  
**Live development site:** <https://ems-delta-indol.vercel.app/>  
**Project operating record:** [`HANDOFF.md`](HANDOFF.md)

## What is in the application

The signed-in app has eleven role-filtered screen destinations after EMS-0004 is applied. A person with multiple roles can see more than one screen. The navigation is a usability filter only; it is not an authorization boundary.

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

The database is authoritative for the current user, company and roles. Company-owned records are scoped to a tenant through transaction-local context and PostgreSQL RLS. The API must connect using the restricted `ems_app_runtime` role; migration/bootstrap tasks use the separate database owner connection. Never run the API as the database owner, superuser or a `BYPASSRLS` role.

## Repository layout

| Path | Purpose |
|---|---|
| `HANDOFF.md` | Current operating record: rules, architecture invariants, known issues, decisions, roadmap and status history. Read it before making changes. |
| `DEPLOYMENT.md` | GitHub web-UI deployment, database setup and operational checks. |
| `backend/` | Express API, database migrations/upgrades, bootstrap scripts and PostgreSQL integration tests. |
| `web/` | React/Vite application, consoles, appearance enhancements and browser tests. |
| `.github/workflows/update-and-setup.yml` | Manual upload/unpack/deploy and optional database setup workflow. |
| `.github/workflows/ci.yml` | Backend/PostGIS tests plus web tests and production build. |
| `vercel.json` | Routes `/api/*` to the backend service and other paths to the web service. |

## Development and verification

The GitHub Actions CI workflow is the current repeatable verification path:

- Backend tests run on Node.js 26 against a disposable PostgreSQL 16 + PostGIS service.
- The backend test command discovers `backend/tests/*.test.js` automatically and runs files serially with a per-test timeout.
- Web tests run with Vitest. The Vite test configuration disables Node's built-in Web Storage inside forked workers on Node 25+ so jsdom can provide browser `localStorage` and `sessionStorage`.
- The web job runs `npm test` and then `npm run build`.

The owner reported that the corrected post-update CI run passed all jobs on 2026-12-04. Exact test counts were not supplied, so this README does not state counts. The separate **Update and set up** workflow deploys/unpacks updates and optionally upgrades the database; it is not itself the test suite. See [`DEPLOYMENT.md`](DEPLOYMENT.md).

**Backend test warning:** backend integration tests rebuild the test database schema (`DROP SCHEMA public CASCADE`) and may reset the test runtime-role password. Set `TEST_DATABASE_URL` to a dedicated disposable PostgreSQL/PostGIS database only. Never point tests at production, staging with useful data, or any database you need to preserve.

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
