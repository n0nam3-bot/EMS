# EMS-0031 Inspections router path migration review

## Scope

Move the existing inspections router implementation from `backend/backend_routes_inspections.js` to `backend/routes/inspections.routes.js`. Keep the former path as a self-identifying compatibility re-export. Update only the server import path and preserve `app.use("/api", inspectionRoutes);` in its existing position after QA and before Facilities.

This is a path-only migration. The canonical source is copied from the EMS-0030 source tree; only the header path and relative import prefixes change. No endpoint, SQL, response shape, role, tenant or database behavior is intentionally changed.

## Existing API and authorization contract

- `router.use(requireAuth)` remains the router-wide authentication boundary.
- `GET /checklist` remains authenticated and reads the existing checklist through `withTenant(req.user.tenantId)`. Optional `unitId` and `kind` validation, capability filtering, sorting and returned row shape remain unchanged.
- `POST /checklist`, `PATCH /checklist/:id` and `POST /checklist/import` remain restricted by the existing `ADMIN = requireRole("supervisor", "it_admin")` middleware. Input validation, tenant-scoped SQL, ordering, duplicate checks and response shapes remain unchanged.
- `POST /unit-checks` remains authenticated. Existing unit membership and role-specific rules remain intact: vehicle checks are tied to the unit's assigned vehicle and driver eligibility; BLS checks require an EMT/AEMT/paramedic crew member or supervisor; ALS checks require a paramedic or supervisor; only the current unit crew or the existing supervisor exception can act. Check and item rows remain written within `withTenant`.
- `POST /unit-checks/inspection` remains `ADMIN`-restricted and records the existing DMV/mechanical/DOH/other periodic inspection kinds against the vehicle. Existing UUID/date/result validation, tenant-scoped inserts and next-inspection update remain unchanged.
- `GET /unit-checks/status` remains authenticated and returns the same unit/check/periodic-inspection status projection from tenant-scoped reads.
- All database calls remain inside the existing `withTenant(req.user.tenantId)` boundaries. No SQL, table, migration or RLS policy changes are included.

## Compatibility and regression gates

- `backend/server.js` imports `./routes/inspections.routes.js`; it must not import the old flat path.
- `backend/backend_routes_inspections.js` is a one-line compatibility re-export and returns the exact same router object as the canonical path.
- The Inspections mount remains after `qaRoutes` and before `facilityRoutes`.
- `backend/tests/inspections-router-module-location.test.js` locks module identity and the server import/mount order.
- `backend/tests/repository-entrypoint-audit.test.js` asserts canonical production reachability, alias non-reachability from the server and test discovery. `scripts/repository-audit.config.json`, both project maps and this review identify the new path.
- The hosted candidate audit writes a distinct `docs/architecture/audits/EMS-0031-reference-audit.md`; older audit reports remain immutable.

## Explicit exclusions

No endpoint behavior, SQL, database schema, permissions, authentication, tenant isolation, audit behavior, dispatch behavior, vehicle/fleet behavior, frontend behavior or workflow changes are included. No compatibility alias is deleted. The migration does not authorize real patient/staff data.

## Verification required

The Protocol v3 candidate preflight must run the full backend PostgreSQL 16 + PostGIS suite, web tests and production build. Confirm the Inspections module-location test, repository-entrypoint audit and project-map check pass, and that the hosted EMS-0031 audit reports no unresolved relative imports or local Markdown links. Post-publication exact-commit CI, Vercel/live `/api/version` and owner/browser acceptance remain separate evidence gates.
