# Repository Reference Audit

This is the operating guide for EMS's read-only static dependency and reference scanner. The scanner helps establish relationships before a rename, move or cleanup; it is not permission to delete files.

## Run the audit

From the repository root:

```bash
node scripts/check-repository-references.mjs
```

The complete backend test suite also runs both the entrypoint audit and reference assertions:

```bash
cd backend
npm test
```

## Where hosted results are saved

During Protocol v3 candidate preflight, `backend/tests/repository-entrypoint-audit.test.js` writes the complete release-specific report to both:

- the GitHub Actions job summary; and
- the manifest-listed repository report [`audits/EMS-0026-reference-audit.md`](audits/EMS-0026-reference-audit.md).

The backend test generates the report from the exact candidate source tree. The updater stages manifest-listed files only after the backend tests, web tests and production build pass. If a later candidate check fails, the generated report is not published as source.

`backend/tests/repository-reference-audit.test.js` retains focused scanner unit tests and contributes a CI summary, but no longer overwrites the historical EMS-0019 report. The older [`audits/EMS-0019-reference-audit.md`](audits/EMS-0019-reference-audit.md) and [`audits/EMS-0020-reference-audit.md`](audits/EMS-0020-reference-audit.md) remain immutable snapshots.

## What the scanner checks

- Literal relative JavaScript/JSX/TypeScript imports and exports.
- Literal dynamic `import("./path")` and CommonJS `require("./path")` calls.
- Quoted or unquoted CSS/SCSS `@import` dependencies in the static module graph.
- Local Markdown links.
- Configured filename mentions with exact file and line references.
- Separate static reachability graphs for production runtime, operations and test discovery.
- Simple direct `node <file>` commands in package scripts, plus explicitly configured workflow entrypoints.

The current configuration identifies `backend/server.js` and `web/src/main.jsx` as production roots. It separately includes the Protocol v3 workflow's upgrade/bootstrap entrypoints, repository checking scripts, backend test patterns and web Vitest test/spec patterns. `backend/migrate.js` is discovered from the backend package's `migrate` script.

The canonical incident-router implementation is `backend/routes/incidents.routes.js`; its former `backend/backend_routes_example.js` path is a one-line compatibility re-export. EMS-0025 confirms the same pattern for Fleet: `backend/routes/fleet.routes.js` is canonical and `backend/backend_routes_fleet.js` remains a one-line compatibility re-export. EMS-0026 is prepared to apply the same pattern to Schedule: move the implementation to `backend/routes/schedule.routes.js` and retain `backend/backend_routes_schedule.js` as a one-line compatibility re-export. This becomes the live composition only if hosted candidate preflight and publication succeed.

See [`ENTRYPOINT_AUDIT_MODEL.md`](ENTRYPOINT_AUDIT_MODEL.md) for the exact group definitions and interpretation. Pending `uploads/` packages and historical `releases/` material are excluded from active reference scanning.

## Limitations and safe interpretation

This is a static scanner, not a complete JavaScript parser, shell interpreter, bundler or runtime tracer. Computed imports, runtime reflection, generated paths, runtime database values, dynamic registration, framework conventions, arbitrary CSS asset URLs and names assembled from strings may not be resolved. Remote Markdown targets and every heading anchor are not fully validated. Complex package scripts and workflow wrappers require manual inspection.

A module reported as not statically reachable from configured groups is a **manual-review candidate only**, never a deletion recommendation. A module outside production runtime may still be required by operations or tests. Before removing, renaming or moving anything, inspect dynamic/runtime registration, package scripts, workflow references, Vite configuration, test discovery, SQL references, project maps, generated assets and actual browser behavior.

## Backend route migration status

The production implementation for incidents lives at `backend/routes/incidents.routes.js`; `backend/server.js` imports it and preserves its established `/api` mount position. The old path remains a one-line re-export as a precaution for opaque computed/runtime consumers that a static text/import scan cannot conclusively rule out. It has no separate business logic. Remove it only after manual dynamic-reference review and regression tests establish that no consumer remains, then use Protocol v3's exact checksum-verified deletion process.


EMS-0025 added `backend/tests/schedule-api.test.js` against disposable PostgreSQL/PostGIS; the corrected fixture distinguishes `users.user_id` from the generated `crew_members.crew_member_id`. Its candidate preflight and EMS CI #88 passed on the exact EMS-0025 apply commit. EMS-0026 is prepared to move the implementation to `backend/routes/schedule.routes.js`, change only the three sibling imports and the server import, and preserve its registration position after facilities and before Fleet. The old path will remain a one-line compatibility re-export after application. See [`SCHEDULE_ROUTER_MIGRATION_REVIEW.md`](SCHEDULE_ROUTER_MIGRATION_REVIEW.md).

In the EMS-0026 candidate tree, the Schedule router at `backend/routes/schedule.routes.js` is intended to mount after facilities and before Fleet. The Fleet router at `backend/routes/fleet.routes.js` is mounted after Schedule and before reports. Its former `backend/backend_routes_fleet.js` path remains a one-line compatibility re-export. See [`FLEET_ROUTER_MIGRATION_REVIEW.md`](FLEET_ROUTER_MIGRATION_REVIEW.md) and the EMS-0024 historical report.
