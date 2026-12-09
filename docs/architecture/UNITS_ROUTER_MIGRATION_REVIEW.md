# Units Router Migration Review — EMS-0027

## Decision

Move the existing Units router implementation from `backend/backend_routes_units.js` to `backend/routes/units.routes.js`. Keep the former path as a one-line compatibility re-export. Change the server import only; preserve the existing `/api` registration position after `locationRoutes` and before `complianceRoutes`.

This is a path-only migration. Do not change endpoints, SQL, transaction boundaries, permissions, tenant rules, status transitions, event semantics, schema or database migrations.

## Source responsibility

The Units router owns:

- `GET /units`: tenant-scoped listing of non-retired units, current location coordinates, designation/capability, linked fleet vehicle details, and crew display rows (including `crewMemberId`, field level and `canDrive`). An unstaffed unit must retain an empty `crew` array rather than a null-filled object.
- `PATCH /units/:id/status`: authenticated unit status transitions, including UUID/status validation, optional supervisor/dispatcher override, reason validation, unit row locking, current active incident lookup, dispatch transition rules, crew-only-own-unit checks, return-to-service crew requirements, status history, incident event recording, override audit and metadata status broadcast.

## Imports and callers

Canonical route imports after the move:

- `../backend_db.js` — tenant transaction/context.
- `../backend_auth.js` — authentication middleware.
- `../backend_websocket.js` — unit status invalidation broadcast.
- `../backend_dispatch.js` — transition, crew completeness, event and override/audit helpers.

`backend/server.js` remains the stable composition root and imports the canonical file. The new module-location test asserts that it does not import the legacy path and that the registration order remains `locationRoutes` → `unitRoutes` → `complianceRoutes`.

## Existing functional regression coverage

No new behavior test is introduced because the existing API suite already exercises the operational contract:

- `backend/tests/api-client.test.js`: `/units` response shape, crew display and empty crew array for an unstaffed unit.
- `backend/tests/dispatch-lifecycle.test.js`: dispatch lifecycle transitions and history; refuses assignment to out-of-service/busy/closed/missing units; racing dispatchers; override reason/audit rules; crew status changes only for their currently assigned unit; return to service requires crew.
- `backend/tests/units-router-module-location.test.js` (new): canonical/legacy module identity and server registration position.

The integration suites use disposable PostgreSQL 16 + PostGIS and may reset the `public` schema. Hosted candidate tests must use the workflow's disposable database; never run against production or a database with valuable data.

## Security and data invariants

Preserve all existing controls without widening them:

- `requireAuth` remains mounted on the router.
- All data reads/writes continue through `withTenant(req.user.tenantId, ...)`.
- The authenticated server identity remains the source for tenant/user context.
- Crew can change status only for a unit they are currently assigned to.
- Only existing supervisor/dispatcher permissions may override transition/crew rules; a reason of at least three trimmed characters is required.
- The unit row lock and transaction continue to prevent competing transitions from both succeeding.
- Status changes continue to write `unit_status_history`; incident-associated transitions continue to record events; overrides continue to be audited.
- Socket broadcasts remain metadata-only invalidation hints. Authenticated API/database reads remain authoritative.

## Package scope

EMS-0027 also synchronizes HANDOFF, project maps, the entrypoint audit test/configuration, source inventory, target architecture, reference-audit instructions, documentation navigation, roadmap and this review. The EMS-0026 audit remains immutable. EMS-0027 is published at apply commit `54091840365a251ddd26c500f43da506460bbc6b`; its receipt records successful hosted backend/PostgreSQL 16 + PostGIS, web-test and production-build preflight, and its published static report records 160 files/187 resolved static dependencies with no unresolved imports or local Markdown links. Exact-commit post-publication CI and production deployment remain unverified; the visible EMS CI #89 belongs to EMS-0026.

No SQL, migration file, protected GitHub workflow, frontend source or permission definition is changed. No legacy alias is deleted.

## Release gate

1. Local package syntax, project-map JSON structure, module identity/import order, archive membership and SHA checks pass.
2. Hosted Protocol v3 candidate preflight passed the backend PostgreSQL 16 + PostGIS suite, web tests and production build.
3. The published EMS-0027 audit records zero unresolved literal relative imports and zero broken local Markdown links; it remains static review evidence, not deletion authority.
4. Source publication and the EMS-0027 deployment receipt identify the applied release and base.
5. Post-publication EMS CI on the exact EMS-0027 apply commit remains unverified; the visible EMS CI #89 was on EMS-0026.
6. Vercel deployment/live `/api/version` and owner browser acceptance remain separately unverified.
