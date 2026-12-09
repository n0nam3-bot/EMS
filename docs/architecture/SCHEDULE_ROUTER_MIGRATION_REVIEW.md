# Schedule Router Migration Review — EMS-0026

## Outcome

EMS-0025 established a disposable PostgreSQL 16 + PostGIS HTTP regression gate for the existing Schedule API. The first candidate attempt exposed a test-fixture identity error: the API accepts `crew_members.crew_member_id`, not the linked login's `users.user_id`. The corrected fixture captures generated crew-member IDs with `RETURNING`, continues to use `users.user_id` for JWT subjects, and passed candidate preflight plus post-publication EMS CI #88 on the exact EMS-0025 apply commit `1db3832a162fae8f80326669e475488bfe0d5c6d`.

The EMS-0026 candidate package is scoped to perform this path-only migration:

- Canonical implementation: `backend/routes/schedule.routes.js`.
- Composition root: `backend/server.js` imports `./routes/schedule.routes.js`.
- Compatibility path: `backend/backend_routes_schedule.js` is a one-line default re-export of the canonical router.
- Shared dependencies remain the same modules; only relative specifiers change to `../backend_db.js`, `../backend_auth.js` and `../backend_routes_admin.js`.
- Registration order remains facilities → Schedule → Fleet → reports.

The candidate copies the original implementation without changing route handlers, SQL/query text, middleware, error mapping, tenant transaction usage or default export shape. The compatibility alias is intentionally retained because static analysis cannot prove that no computed/runtime consumer exists.

## Runtime contract preserved

| Endpoint | Contract that remains unchanged |
|---|---|
| `GET /schedule` | Staffing roles only; validates `from` and `to`; end must follow start; maximum range 35 days; tenant-scoped overlap query. |
| `GET /schedule/mine` | Any authenticated user; only that user's upcoming shifts in the next 14 days. |
| `POST /schedule` | Staffing roles only; uses `crew_member_id`; validates unit, date range, maximum 24-hour shift and up to 31 occurrences; active field staff only; explicit Driver requires `can_drive`; any overlap rejects the complete batch. |
| `PATCH /schedule/:id` | Staffing roles only; tenant-scoped row lock; validates range, overlap, unit and driver eligibility. |
| `DELETE /schedule/:id` | Staffing roles only; tenant-scoped delete; unknown/other-tenant shifts return 404. |
| `POST /schedule/apply` | Staffing roles only; `dryRun` returns a plan without writes; explicit driver seats are honored; otherwise only `can_drive=true` may be selected automatically; applies through the existing `placeCrewMember` operation. User-triggered, never a background job. |

## Regression coverage

`backend/tests/schedule-api.test.js` tests the real HTTP API against a disposable PostgreSQL/PostGIS database using invented tenants, users, crew and units. It covers authentication/role gates, bounded reads, `mine`, field and driver eligibility, occurrence creation and overlap rollback, tenant isolation, update/delete, crew-from-schedule dry-run and apply behavior. The fixture keeps `users.user_id` and `crew_members.crew_member_id` distinct.

`backend/tests/schedule-router-module-location.test.js` proves the legacy import resolves to the identical Express router object and that `backend/server.js` imports the canonical path while preserving Facilities → Schedule → Fleet → Reports registration order.

The full hosted EMS-0025 preflight and EMS CI #88 passed on the exact EMS-0025 apply commit. EMS-0026 candidate preflight, generated report and post-publication CI must be verified after upload; do not mark them passed in advance.

## Scope and safety

EMS-0026 changes only the Schedule module path, its three relative imports, the server import, a compatibility re-export, module-location regression coverage, the entrypoint-audit target/report, and synchronized maps/documentation/HANDOFF. It makes no DDL, migration, RLS, permission, authentication, clinical access or business-logic change. Backend build marker remains 20. `requires_database` is false.

Keep this application on invented/demo data only. The Schedule API test drops and recreates the `public` schema in its database; execute it only against the disposable PostGIS test database supplied by CI, never production or another valuable environment.

## Compatibility alias retirement

Do not remove `backend/backend_routes_schedule.js` in EMS-0026. Keep it as a one-line re-export until a separate manual dynamic/runtime-reference review and regression test prove no supported consumer remains. Any later deletion requires the updater's exact current-file SHA-256 deletion declaration. The alias contains no business logic and must not become a second implementation.
