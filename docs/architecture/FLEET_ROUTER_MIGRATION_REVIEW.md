# Fleet Router Migration Review — EMS-0024

**Base:** EMS-0023 apply commit `025bb848fbe19710df1484b1f3730025172b8ea1`.  
**Release:** EMS-0024 · sequence 24 · backend build marker remains 20.  
**Scope:** Path-only move of the Fleet HTTP router into `backend/routes/`, plus a compatibility re-export, a module-location regression test and synchronized audit/navigation evidence.

## 1. Migration decision

The Fleet router implementation moves from `backend/backend_routes_fleet.js` to `backend/routes/fleet.routes.js`. The old path remains as a small re-export of the canonical module. The new directory is the final intended backend route location documented by `TARGET_ARCHITECTURE.md`; this is not an intermediate rename.

The 142-line EMS-0023 source was reviewed at the immutable base. Its only sibling-module imports are `backend_db.js` and `backend_auth.js`; their specifiers change from `./...` to `../...` to reflect the new directory depth. No handler, SQL statement, route path, status code, response shape, authorization middleware, tenant context, validation or transaction logic is intentionally changed.

## 2. Endpoints and invariants preserved

The router continues to provide:

- `GET /fleet` — tenant-scoped vehicle listing, search, pagination, retired-record filtering and the available-vehicle picker.
- `POST /fleet` and `PATCH /fleet/:id` — supervisor/IT-admin creation and updates.
- `DELETE /fleet/:id` — block removal while assigned; delete never-used vehicles and retire vehicles with historical checks/assignments so history remains intact.
- `POST /fleet/:id/out-of-service` and `POST /fleet/:id/return-to-service` — supervisor/IT-admin/dispatcher staffing transitions with reason validation.
- `PUT /units/:id/vehicle` — staffing role-gated assignment/swap/removal; only a staffed unit can receive an in-service, unassigned vehicle; preserve unit-vehicle history and optional old-vehicle out-of-service marking.

Keep router-wide `requireAuth`, `requireRole` gates, `withTenant(req.user.tenantId, ...)`, server-derived tenant/user identity and existing database isolation unchanged. This release contains no SQL/DDL, migrations, permission changes, authentication changes or API redesign.

## 3. Server composition

`backend/server.js` imports `fleetRoutes` from `./routes/fleet.routes.js`. Its `/api` registration remains after `scheduleRoutes` and before `reportRoutes`. Route registration order is preserved exactly; no other route import or mount is changed.

`backend/backend_routes_fleet.js` remains a compatibility re-export only. This prevents an unreviewed computed/runtime import from breaking while ensuring there is one implementation. Remove the alias only after a separate dynamic/runtime-reference review and regression checks, using Protocol v3's exact checksum-verified deletion procedure.

## 4. Existing behavioral coverage

`backend/tests/manning.test.js` is an existing real HTTP/API test against a disposable PostgreSQL database. It covers creating vehicles, listing free in-service vehicles, rejecting assignment to an unmanned unit, rejecting an out-of-service vehicle, returning a vehicle to service, retaining a vehicle while crew remain, releasing it when the final crew member leaves, preserving `unit_vehicle_log` attribution, and not disturbing a unit already assigned to an incident. It also covers crew deactivation/removal freeing a vehicle.

The new `backend/tests/fleet-router-module-location.test.js` asserts that the old and new paths resolve to the exact same router instance, `server.js` imports only the canonical path, and Fleet remains mounted after schedule and before reports. The hosted reference audit adds production reachability and both canonical/legacy target checks.

## 5. Validation boundary

Local package validation covers syntax, JSON/manifest structure, exact base HANDOFF bytes, archive membership and payload hashes, canonical/legacy module references and route mount order. Full PostgreSQL 16 + PostGIS backend tests, web tests/build, project-map/reference checks, generated EMS-0024 report publication and post-publication CI must be judged from the exact GitHub Actions runs after upload. Never claim those hosted results from local syntax checks.
