# Incident Router Migration Review — EMS-0023

**Base:** EMS-0022 apply commit `59ecceb6ed83de1b3769a7d00455d987a16695b5`.  
**Release:** EMS-0023 · sequence 23 · backend build marker remains 20.  
**Published result:** EMS-0023 applied at `025bb848fbe19710df1484b1f3730025172b8ea1`. Its candidate preflight and post-publication EMS CI #84 passed on that exact commit, including PostgreSQL 16 + PostGIS backend tests and web tests/production build. The exact source/CI evidence is linked from the EMS-0023 deployment receipt and Actions run.

## 1. Migration decision

The active incident/call/assignment/mutual-aid Express router now has one canonical implementation path: `backend/routes/incidents.routes.js`. `backend/server.js` imports that path. The former `backend/backend_routes_example.js` path is retained as a seven-line compatibility re-export only; it contains no route handlers or business logic. This avoids deleting a potentially referenced path before opaque computed/runtime consumers can be conclusively ruled out.

This is a path-organization change only. It does not change endpoints, middleware, permissions, authorization, tenant context, SQL, database schema, status transitions, transaction boundaries or dispatch behavior.

## 2. Runtime composition and import contract

The canonical module is imported in `backend/server.js` as `incidentRoutes` from `./routes/incidents.routes.js`. Its `/api` mount remains immediately after `authRoutes` and `platformRoutes`, and before `adminRoutes`. A module-location regression test imports both the canonical and legacy paths and asserts that they resolve to the exact same router instance.

The five imports from backend sibling services are adjusted only for the new directory depth:

- `../backend_db.js` — tenant/database transaction context.
- `../backend_auth.js` — authentication and role middleware.
- `../backend_audit.js` — protected-read and denied-action auditing.
- `../backend_geocode.js` — address geocoding.
- `../backend_dispatch.js` — dispatch lifecycle/event helpers.

The default router export, router-wide `requireAuth`, `requireRole` checks, all route definitions, database calls, redaction, audit writes and transaction boundaries remain unchanged.

## 3. Endpoint surface and security invariants

The router continues to serve:

- `GET /incidents` and `GET /incidents/:id` — tenant-visible board/detail, cross-tenant mutual-aid redaction, 404 for invisible incidents and protected-read auditing.
- `GET /incidents/:id/events` — tenant-scoped event timeline.
- `POST /incidents` and `PATCH /incidents/:id` — incident intake and partial correction.
- `POST /incidents/:id/assignments` and `DELETE /incidents/:id/assignments/:unitId` — assignment/release and unit history.
- `POST /incidents/:id/complete` and `POST /incidents/:id/cancel` — lifecycle closure while preserving timeline and audit history.
- `POST /mutual-aid/grants` and `POST /mutual-aid/grants/:linkId/revoke` — supervisor/compliance grants, tenant-scoped revocation and the 72-hour cap.

Preserve database-enforced RLS, `withTenant` context, server-derived identity, `auditView` within protected-read transactions, `auditDenied` for role refusals, assisting-agency redaction of patient/contact identity and grant revocation as a status update rather than deletion. Do not introduce client-controlled tenant/user authorization context or move permission checks into the frontend.

## 4. Regression evidence

EMS-0022 added `backend/tests/incident-router-api-regression.test.js`. Its hosted candidate backend/PostgreSQL 16 + PostGIS suite and post-publication EMS CI #83 passed on exact apply commit `59ecceb6ed83de1b3769a7d00455d987a16695b5`. The test uses invented fixture tenants/users/incidents and covers owner detail access, missing/ungranted cross-tenant 404s, dispatcher denial and denied-action audit, the 72-hour validation, supervisor grants, assisting-tenant list/detail redaction and view audits, cross-tenant revoke refusal, dispatcher revoke denial and immediate access removal after owner revocation.

EMS-0023 adds `backend/tests/incident-router-module-location.test.js`, which verifies that the old path re-exports the same router instance and that the server retains the required canonical import and exact mount order. The richer `repository-entrypoint-audit.test.js` also asserts production reachability of the canonical module, absence of a server import from the alias, and the alias's re-export-only status. The release-specific static audit is written to [`audits/EMS-0023-reference-audit.md`](audits/EMS-0023-reference-audit.md) during candidate preflight. The EMS-0023 candidate preflight generated the immutable `audits/EMS-0023-reference-audit.md` report. Post-publication EMS CI #84 also passed on the exact EMS-0023 apply commit.

## 5. Compatibility alias and removal gate

The legacy path is intentionally kept as a single re-export because static scanning cannot prove that no computed or runtime-built import exists. This is a compatibility precaution, not evidence of a known active legacy caller. The actual business logic exists only in `backend/routes/incidents.routes.js`; `backend/server.js` imports only the canonical route.

Remove `backend/backend_routes_example.js` only after a later manual dynamic/runtime-reference review covers scripts, tests, deployment/runtime registration and any string-built module paths, and regression checks establish that supported consumers no longer need it. At that point use Protocol v3's exact current-file SHA-256 deletion declaration and matching zero-byte archive member. Never weaken or bypass the updater's deletion checksum guard.

## 6. Audit interpretation

- EMS-0019 and EMS-0020 reports are immutable historical snapshots. Their old paths and counts must not be presented as current references.
- EMS-0023's generated report is the immutable post-incident-migration static reference audit; EMS-0024 generates the current post-Fleet-migration report. It is evidence for human review, not a complete runtime trace or deletion authorization.
- The legacy alias appears in the configured reference-target report by design. A match in its own explanatory comment is expected; a production `server.js` import of the old path is not.
- No database migration, DDL, role/permission change, deployment-workflow change or unrelated application refactor is included.
