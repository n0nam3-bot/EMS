# Schedule Router Migration Review — EMS-0026

## Outcome

EMS-0025 established a disposable PostgreSQL 16 + PostGIS HTTP regression gate for the existing Schedule API. The first candidate attempt exposed a test-fixture identity error: the API accepts `crew_members.crew_member_id`, not the linked login's `users.user_id`. The corrected fixture captures generated crew-member IDs with `RETURNING`, while continuing to use `users.user_id` for JWT subjects. The corrected EMS-0025 candidate preflight passed and post-publication EMS CI #88 passed on exact apply commit `1db3832a162fae8f80326669e475488bfe0d5c6d`.

EMS-0026 is published and verified. It moved the implementation to `backend/routes/schedule.routes.js`, updated its three relative dependency paths and the server import, and retained `backend/backend_routes_schedule.js` as a one-line compatibility re-export. The established server registration order remains Facilities → Schedule → Fleet → Reports.

## Runtime contract preserved

| Endpoint | Contract |
|---|---|
| `GET /schedule` | Staffing roles only; validates `from` and `to`; end follows start; maximum range 35 days; tenant-scoped overlap query. |
| `GET /schedule/mine` | Authenticated user sees only their upcoming shifts in the next 14 days. |
| `POST /schedule` | Staffing roles only; accepts `crew_member_id`; validates unit/date range/24-hour maximum/31-occurrence maximum; active field staff only; explicit Driver requires `can_drive`; any overlap rejects the complete batch. |
| `PATCH /schedule/:id` | Staffing roles only; tenant-scoped row lock; validates range, overlap, unit and driver eligibility. |
| `DELETE /schedule/:id` | Staffing roles only; tenant-scoped delete; unknown or other-tenant shifts return 404. |
| `POST /schedule/apply` | Staffing roles only; `dryRun` returns a plan without writes; explicit driver seats are honored; automatic selection requires `can_drive=true`; apply uses the existing `placeCrewMember` operation. It is user-triggered, never a background job. |

## Regression coverage

`backend/tests/schedule-api.test.js` exercises the real HTTP API against disposable PostgreSQL/PostGIS using invented tenants, users, crew and units. It covers authentication/role gates, bounded reads, `mine`, field and driver eligibility, occurrence creation and overlap rollback, tenant isolation, updates/deletes, and crew-from-schedule dry-run/apply. The fixture keeps `users.user_id` and `crew_members.crew_member_id` distinct.

`backend/tests/schedule-router-module-location.test.js` proves that the legacy import resolves to the identical Express router object and that `backend/server.js` imports the canonical path while preserving Facilities → Schedule → Fleet → Reports registration order.

## EMS-0026 verification evidence

The deployment receipt `releases/EMS-0026/deployment-receipt.json` records successful candidate preflight for backend/PostGIS tests, web tests and production build. Post-publication **EMS CI #89** passed on exact apply commit `46fc4f4c4b11c178f472efd5d9687b341619f25b` ([run 48372716596](https://github.com/n0nam3-bot/EMS/actions/runs/48372716596)). The published static report is `docs/architecture/audits/EMS-0026-reference-audit.md`; its results are an EMS-0026 snapshot, not current post-EMS-0027 measurements.

## Scope and safety

EMS-0026 changed the Schedule module path, its three relative imports, the server import, a compatibility re-export, module-location regression coverage, audit target and synchronized maps/documentation/HANDOFF. It made no DDL, migration, RLS, permission, authentication, clinical-access or business-logic change. Backend build marker remains 20; `requires_database` is false.

The Schedule integration suite resets the `public` schema in its database. Run only against the disposable PostgreSQL/PostGIS database provided by CI—never production or a database with valuable data.

## Compatibility alias

Do not remove `backend/backend_routes_schedule.js` based only on static reachability. Keep it as a one-line re-export until separate manual dynamic/runtime-reference review and regression tests prove that no supported consumer remains. Any future deletion requires the updater's exact current-file SHA-256 deletion declaration.
