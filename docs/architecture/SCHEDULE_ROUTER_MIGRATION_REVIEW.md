# Schedule Router Migration Review — EMS-0025

## Decision

Schedule is the next backend route-domain candidate, but it is **not moved in EMS-0025**. EMS-0025 adds real API regression coverage against the existing route and publishes a fresh entrypoint/reference audit. The path-only move is gated for EMS-0026 after the hosted PostgreSQL 16 + PostGIS tests, full candidate preflight, generated report and post-publication CI are reviewed.

## Current source and composition

- Current implementation: `backend/backend_routes_schedule.js`.
- Composition root: `backend/server.js` imports `./backend_routes_schedule.js` and mounts `scheduleRoutes` after `facilityRoutes` and before `fleetRoutes`.
- Existing imports: `withTenant` from `./backend_db.js`; `requireAuth` and `requireRole` from `./backend_auth.js`; `placeCrewMember` from `./backend_routes_admin.js`.
- Planned EMS-0026 canonical destination: `backend/routes/schedule.routes.js`.
- Planned compatibility path: `backend/backend_routes_schedule.js`, reduced to a one-line default re-export after EMS-0026. It must contain no second implementation.

When moved, the three sibling imports must become `../backend_db.js`, `../backend_auth.js` and `../backend_routes_admin.js`. `backend/server.js` must import `./routes/schedule.routes.js`. Its mount position must remain facilities → schedule → Fleet → reports; no route order changes are part of the migration.

## Existing endpoint and behavior contract

| Endpoint | Access and contract to preserve |
|---|---|
| `GET /schedule` | Supervisor, IT administrator or dispatcher; requires valid `from`/`to`, end after start and no more than 35 days. Tenant-scoped rows only. |
| `GET /schedule/mine` | Any authenticated user; only that user's upcoming shifts in the next 14 days. |
| `POST /schedule` | Staffing roles only; validates crew and optional unit IDs, active field staff, optional driver eligibility, dates, maximum 24-hour shift and up to 31 occurrences. Overlap in any occurrence rejects the complete transaction. |
| `PATCH /schedule/:id` | Staffing roles only; tenant-scoped, validates the new range, overlap, unit and driver seat. |
| `DELETE /schedule/:id` | Staffing roles only; tenant-scoped deletion, 404 for a shift outside the caller's tenant or already removed. |
| `POST /schedule/apply` | Staffing roles only; `dryRun` returns the plan without changes. Explicit driver seats are honored; otherwise only an employee with `can_drive=true` may be selected as the automatic driver. Applying delegates placement to the existing `placeCrewMember` operation. This is user-triggered, not a background job. |

`withTenant` is the transaction and tenant-context boundary. PostgreSQL row-level security remains authoritative. The route does not accept a client-supplied tenant as authorization context.

## EMS-0025 regression coverage

`backend/tests/schedule-api.test.js` exercises the real HTTP API against a disposable PostgreSQL/PostGIS database with invented agency/user/crew/unit fixtures. It covers:

- missing authentication, crew and office-role denials, and supervisor/dispatcher staffing access;
- invalid, reversed and overlong schedule read ranges;
- invalid crew IDs, non-field personnel, ineligible driver selection, invalid and over-24-hour shifts;
- repeated occurrences, listing, personal schedule reads and all-or-nothing rollback when a later occurrence overlaps;
- cross-tenant list isolation and rejection of attempts to assign a tenant's schedule to another tenant's unit;
- update/delete validation, overlap protection and tenant boundaries;
- the dry-run and apply workflow, including the rule that clinical field level alone does not confer driving eligibility.

The test calls `DROP SCHEMA public CASCADE` as part of its disposable database setup. CI must provide an empty disposable Postgres 16 + PostGIS database. Never run it against production, staging-with-data or any valuable database. All fixture content is synthetic.

The fixture keeps identity domains separate: JWT/session subjects use `users.user_id`, while Schedule API requests and shift rows use the separately generated `crew_members.crew_member_id`. Each inserted crew fixture captures `crew_member_id` via `RETURNING`; tests never assume the two identifiers are equal.

## EMS-0025 scope boundary

EMS-0025 changes test coverage, audit/report routing, maps and documentation only. It does not change the Schedule implementation, `backend/server.js`, endpoint definitions, SQL, RLS policies, permissions, clinical access, authentication or scheduling behavior. The backend build marker remains 20 and the release declares no database upgrade.

## EMS-0026 migration gate

Proceed only when EMS-0025's updater receipt and post-publication CI show the new Schedule API test and full suites passed, and the exact EMS-0025 audit has been reviewed. Then move only this router, adjust the three relative imports and the single server import, keep the route mounted in the existing position, add a canonical/legacy module-identity test, update maps and report targets, and preserve the old path as a compatibility alias. Do not bundle unrelated domain moves or logic changes.
