# EMS-0030 Facilities router path migration review

## Scope

Move the existing Facilities router implementation from `backend/backend_routes_facilities.js` to `backend/routes/facilities.routes.js`. Keep the former file as a documented compatibility re-export. Update the server import without moving `app.use("/api", facilityRoutes);` from its established position after Inspections and before Schedule.

This is a path-only organization change. No route, SQL, schema, permission, response, geocoding or database behavior is intentionally changed.

## Preserved endpoint contract

- `GET /facilities` remains authenticated. It uses `withTenant(req.user.tenantId)`, returns the existing facility fields and `X-Total-Count`, defaults to active records, supports the existing query search and bounded pagination, and honors `all=1` only for users with supervisor or IT-admin roles.
- `POST /facilities` remains guarded by the existing `ADMIN` role (`supervisor`, `it_admin`). It retains current input validation, address geocoding before the database transaction, tenant-scoped insert, duplicate-name conflict handling and response shape.
- `PATCH /facilities/:id` remains guarded by the same `ADMIN` role. It retains UUID/input validation, coordinate/address geocoding rules, tenant-scoped update, duplicate-name conflict handling and 404 behavior.
- `router.use(requireAuth)`, `withTenant`, `geocodeAddress`, the `FACILITY_TYPES` export, SQL and response fields are retained.

## Compatibility and regression gates

- The new canonical module must be the router mounted by `backend/server.js`.
- `backend/backend_routes_facilities.js` must remain a self-identifying one-line compatibility re-export that returns the exact same router instance.
- The Facilities mount remains after `inspectionRoutes` and before `scheduleRoutes`.
- `backend/tests/facilities-router-module-location.test.js` checks module identity and import/mount order.
- `backend/tests/repository-entrypoint-audit.test.js` and `scripts/repository-audit.config.json` recognize both paths, assert the canonical production import and keep the release-specific report separate from earlier immutable reports.

## Explicit exclusions

No Facilities data model or endpoint behavior is changed. No DDL, migrations, database upgrade, user-role change, tenant isolation change, dispatch authorization change, audit behavior change, endpoint addition/removal or alias deletion is included. The migration does not authorize real patient/staff data.

## Verification required

The Protocol v3 candidate preflight must run the full backend PostgreSQL 16 + PostGIS suite, web tests and production build. Confirm the new module-location test and repository-entrypoint audit pass, the EMS-0030 audit report is generated, and the report shows no unresolved relative imports or broken local Markdown links. Post-publication exact-commit CI, Vercel/live version and owner/browser acceptance remain separate evidence gates.
