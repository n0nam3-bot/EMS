# Compliance Router Migration Review — EMS-0029

## Decision

Move the existing Compliance router implementation from `backend/backend_routes_compliance.js` to `backend/routes/compliance.routes.js`. Keep the former path as a one-line compatibility re-export. Change only the import in `backend/server.js`; preserve its existing `/api` registration position after `unitRoutes` and before `pcrRoutes`.

This is a path-only migration. Do not change endpoint paths, response fields, SQL, transaction boundaries, authentication, roles, tenant rules, audit calls, schema or database migrations.

## Source responsibility

The Compliance router owns:

- `GET /certifications`: authenticated, tenant-scoped certification listing, optionally narrowed by `crewMemberId`.
- `GET /vehicles`: authenticated, tenant-scoped inspection-due listing for non-retired fleet vehicles.
- `GET /pcr-review`: authenticated, tenant-scoped, audited, read-only listing of submitted/reopened charts with completeness results. The reviewer gate remains `qa_qi`, `compliance_officer` or `read_only_auditor`. EMS-0028's `LEFT JOIN LATERAL` evaluates `pcr_completeness_check(p.pcr_id)` once per pending chart while preserving `passed`, `total` and `failed` response fields.

PCR Review does not approve or flag charts. Investigations remains unavailable: no reviewed backing table/schema exists, and no mock investigation records or routes may be presented as live.

## Imports, callers and registration

The canonical route imports `withTenant`, `requireAuth`, `requireRole` and `auditView` from sibling backend modules using `../` paths. `backend/server.js` remains the stable composition root. Its registration order stays `unitRoutes` → `complianceRoutes` → `pcrRoutes`.

`backend/backend_routes_compliance.js` remains a compatibility re-export only. It must not contain a second router implementation and must not be imported by `backend/server.js`.

## Regression coverage

- `backend/tests/compliance-pcr-review-contract.test.js` preserves the read-only reviewer gate, tenant/audit calls, completeness query shape and existing response contract.
- `backend/tests/compliance-router-module-location.test.js` asserts canonical/legacy module identity, canonical server import and registration order.
- `backend/tests/repository-entrypoint-audit.test.js` asserts the Compliance canonical path is production-reachable, the legacy alias is not imported by the server, the module-location test is discovered, and the generated report is written to the EMS-0029-specific path (never the immutable EMS-0027 report). `scripts/repository-audit.config.json` includes both Compliance paths as reference targets.
- `node --check` is required for the canonical module, compatibility alias, server and changed tests.

The module-location test imports Express and therefore runs in the backend test environment after dependencies are installed. It does not require a live database. The PCR contract test is source-contract coverage, not PostgreSQL query execution.

## Security and operational invariants

Preserve `router.use(requireAuth)`, `withTenant(req.user.tenantId)`, the explicit PCR reviewer role gate and `auditView`. Do not widen data access, add chart writes, change endpoint behavior or introduce database DDL. The route remains mounted under `/api` at the same position. Use invented/demo data only.

## Compatibility-alias retirement gate

Do not delete the old flat path in this release. Retire it only after a separate full repository/runtime-reference review, regression evidence and an exact Protocol v3 checksum-verified deletion declaration.
