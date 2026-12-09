# Incident Router Migration Review

**Reviewed source baseline:** `e808661c70ef645a66002dfd21a6eef46639c724` — EMS-0021 apply commit.  
**Application baseline:** EMS-0021 · sequence 21 · backend build marker 20.  
**Planned target:** `backend/routes/incidents.routes.js`.  
**Review release:** EMS-0022. This review and its API regression tests do not move, rename, delete or alter the production incident router.

## 1. Decision and scope

`backend/backend_routes_example.js` is an active production Express router for incidents/calls, event history, unit assignment and release, completion/cancellation, and mutual aid. It is not an example, an orphan or a deletion candidate. Its current name is misleading. The approved architectural destination is `backend/routes/incidents.routes.js`, but a path migration must remain a separate, atomic release after the EMS-0022 regression suite passes candidate preflight and post-publication CI.

This review records the current references, runtime composition, relative-import implications, and behavior evidence. It authorizes only the later path-only migration; it does not authorize endpoint changes, permission changes, database/DDL changes, or unrelated backend cleanup.

## 2. Runtime composition and import contract

At the reviewed source baseline:

- `backend/server.js` imports the router as `incidentRoutes` from `./backend_routes_example.js` (line 32).
- The server mounts it with `app.use("/api", incidentRoutes)` after `authRoutes` and `platformRoutes`, and before `adminRoutes`. Preserve this exact registration position.
- The router applies `router.use(requireAuth)` to its routes.
- It imports `withTenant`, `requireAuth`/`requireRole`, `auditView`, `geocodeAddress` and `recordEvent` from sibling backend modules.
- The router contains direct literal ES module imports; manual inspection found no `require(...)` or `__dirname` usage in this module.

When copied to `backend/routes/incidents.routes.js`, its five sibling specifiers must move up one directory: `../backend_db.js`, `../backend_auth.js`, `../backend_audit.js`, `../backend_geocode.js` and `../backend_dispatch.js`. Keep the default router export, route definitions, router-wide authentication middleware, role middleware, tenant context, audit calls, redaction and transaction boundaries unchanged.

## 3. Reference evidence and refresh requirement

The persisted EMS-0020 scanner report recorded **23 configured textual references** to `backend/backend_routes_example.js` at the EMS-0020 source snapshot. That number is historical evidence; it is not a verified line-by-line matrix for the later EMS-0021 tree. EMS-0021 cleaned and reconciled the HANDOFF and project documentation, so reusing the old line numbers as current would be misleading.

The manually reviewed EMS-0021 source references include these categories:

| Category | Known current source locations | Migration treatment |
|---|---|---|
| Runtime composition | `backend/server.js` | Update the import path; preserve the exact `/api` mount position. |
| Test assertions and scanner tests | `backend/tests/repository-reference-audit.test.js` | Update fixtures/expectations that intentionally inspect current paths; retain tests for old-path absence after migration. |
| Scanner configuration | `scripts/repository-audit.config.json` | Update configured path targets and any path-specific reachability declarations. |
| Machine-readable navigation | `project-map.json` | Update every current path entry atomically. |
| Human navigation and operating docs | `PROJECT_MAP.md`, `HANDOFF.md`, `docs/architecture/SOURCE_INVENTORY.md`, `docs/architecture/REFERENCE_AUDIT.md`, `docs/roadmap/ROADMAP.md` | Update active references and migration notes. |
| Historical release evidence | `docs/architecture/audits/EMS-0019-reference-audit.md`, `docs/architecture/audits/EMS-0020-reference-audit.md` | Preserve as immutable snapshots; their old path mentions are historical, not live imports. |

The EMS-0022 candidate's generated repository-audit output is the authority for the **exact** current set and counts. Before preparing EMS-0023, review that report at the immutable EMS-0022 apply commit and classify every matching result as runtime import, test fixture/assertion, current documentation/map/configuration, or historical evidence. Do not carry forward stale EMS-0020 line numbers, and do not remove any reference merely because a scanner labels it unreachable. This migration-review document itself intentionally names the old path as historical context; update its current-state wording in EMS-0023 while retaining an explanation of the old name.

## 4. Endpoint surface and behavior that must not change

The router currently serves:

- `GET /incidents` — tenant-visible dispatch board, recent closed-call window, cross-tenant mutual-aid redaction and view auditing.
- `GET /incidents/:id` — tenant-scoped detail, 404 when invisible, identity redaction for a shared incident and view auditing.
- `GET /incidents/:id/events` — tenant-scoped event timeline.
- `POST /incidents` and `PATCH /incidents/:id` — intake and partial correction, including server-selected protocol version and address/geocode behavior.
- `POST /incidents/:id/assignments` and `DELETE /incidents/:id/assignments/:unitId` — assignment/release, unit status history and dispatch events.
- `POST /incidents/:id/complete` and `POST /incidents/:id/cancel` — close/cancel, release active units and preserve timeline/audit history.
- `POST /mutual-aid/grants` and `POST /mutual-aid/grants/:linkId/revoke` — supervisor/compliance-only grants, tenant-scoped revocation and the 72-hour cap.

Preserve database-enforced row-level security, `withTenant` context, `auditView` in the same transaction as protected reads, `auditDenied` for role refusals, redaction of patient/contact identity for an assisting agency, and grant revocation as a status update rather than deletion. Do not introduce a client-controlled tenant identifier or move authorization into the frontend.

## 5. Existing and added regression coverage

| Contract | Existing evidence | EMS-0022 addition |
|---|---|---|
| Create and correct incident | `backend/tests/dispatch-lifecycle.test.js`; `backend/tests/auth-admin.test.js` | Existing coverage retained |
| Incident board list | `backend/tests/dispatch-lifecycle.test.js` | Existing coverage retained |
| Incident detail and unknown/invisible 404 | No direct API assertion was found in the inspected dispatch lifecycle suite | New API test |
| Event history, append-only behavior | `backend/tests/dispatch-lifecycle.test.js` | Existing coverage retained |
| Assignment, release, close/cancel, concurrent dispatch | `backend/tests/dispatch-lifecycle.test.js` | Existing coverage retained |
| Cross-tenant denial and RLS | `backend/tests/dispatch-lifecycle.test.js`; `backend/tests/isolation.test.js` | Existing coverage retained |
| Database mutual-aid grant/revoke and 72-hour constraint | `backend/tests/isolation.test.js` | Existing database-level coverage retained |
| Mutual-aid API grant/revoke role gates | No direct route-level coverage was found in the inspected dispatch and auth-admin suites | New API test |
| Shared incident identity redaction and API view audit | Route implements both; no direct route-level regression was found in the inspected suites | New API test |
| Denied grant/revoke audit | `backend/backend_auth.js` routes role refusals through `auditDenied` | New API test asserts denied grant and denied revoke audit entries |

EMS-0022 adds `backend/tests/incident-router-api-regression.test.js`. It uses invented fixture tenants, users, incident/contact values and a disposable PostgreSQL/PostGIS database. It exercises owner detail access, missing and ungranted cross-tenant 404s, dispatcher denial and denied-action audit, the 72-hour validation, supervisor grant, assisting-tenant detail/list visibility with identity redaction, detail and list-read audit entries, cross-tenant revoke refusal, dispatcher revoke denial and its denied-action audit, owner revocation and immediate access removal.

The new file has passed a local Node syntax check during package preparation. The PostgreSQL/PostGIS execution of this test is **pending the EMS-0022 hosted candidate preflight**; do not describe it as passed until GitHub Actions reports it.

## 6. Next migration package requirements

After EMS-0022 candidate preflight and post-publication CI both pass, prepare one isolated router-path migration. That package must:

1. Move the production router body unchanged to `backend/routes/incidents.routes.js`, changing only the five relative import specifiers described above.
2. Update `backend/server.js` to import the new path while preserving the route mount order and all middleware.
3. Update every active test/path assertion found by the fresh EMS-0022 candidate audit, `project-map.json`, `scripts/repository-audit.config.json`, current HANDOFF, PROJECT_MAP, source inventory, reference-audit guidance and roadmap.
4. Preserve the EMS-0019/EMS-0020 audit reports as dated historical evidence.
5. Use Protocol v3's explicit deletion declaration for `backend/backend_routes_example.js`, with the exact current file SHA-256 and matching archive member. The updater rejects a missing, non-regular or hash-diverged deletion target.
6. Keep `requires_database=false`; do not change SQL, database roles, permissions, auth/session behavior, dispatch rules, tenant isolation or mutual-aid policy.
7. Run `node scripts/check-project-map.mjs`, `node scripts/check-repository-references.mjs`, the full backend suite against disposable PostgreSQL 16 + PostGIS, web tests and production build. Review the resulting audit to distinguish historical references from active references.

No compatibility shim is currently planned. The fresh EMS-0022 reference audit must confirm whether every active caller can be updated atomically. Do not add a shim merely to avoid the manifest's deletion guard. If a real consumer is discovered that cannot migrate atomically, reassess and document an explicit, dated shim-removal condition.
