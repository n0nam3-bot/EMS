# Repository Reference Audit

> **Current applied source state (verified 2026-12-10):** EMS-0032 is applied at `5d63e497c1eb57731e0c5d4b1622bf390484790d` (sequence 32, backend build 20; source base `1d3d4948cb667471fa0240bb6b199a8b07e63415`). Its receipt records successful backend/PostgreSQL 16 + PostGIS, web-test and production-build candidate preflight. EMS-0032 changed documentation and release metadata only; EMS-0031 remains the latest generated application-source audit (173 files, 101 source modules, 104 dependency files, 196 resolved dependencies, no unresolved imports or broken local links). Post-publication CI for EMS-0032 and Vercel/live `/api/version` are not independently verified. The shared application version is root `version.json` on `main` for all companies; the legacy Release Manager version selector is abandoned/dormant.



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
- the manifest-listed repository report [`audits/EMS-0031-reference-audit.md`](audits/EMS-0031-reference-audit.md).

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

The EMS-0030 configuration adds both the canonical Facilities route and its legacy alias to the existing canonical/legacy route targets. EMS-0031 adds the canonical Inspections route and its legacy alias; both are present in the current configuration. The current configuration identifies `backend/server.js` and `web/src/main.jsx` as production roots. It separately includes the Protocol v3 workflow's upgrade/bootstrap entrypoints, repository checking scripts, backend test patterns and web Vitest test/spec patterns. `backend/migrate.js` is discovered from the backend package's `migrate` script.

The current canonical route implementations at the applied EMS-0031 source base are:

- Incidents: `backend/routes/incidents.routes.js`; old path `backend/backend_routes_example.js` is a compatibility re-export.
- Fleet: `backend/routes/fleet.routes.js`; old path `backend/backend_routes_fleet.js` is a compatibility re-export.
- Schedule: `backend/routes/schedule.routes.js`; old path `backend/backend_routes_schedule.js` is a compatibility re-export.
- Units: `backend/routes/units.routes.js`; old path `backend/backend_routes_units.js` is a compatibility re-export.
- Compliance: `backend/routes/compliance.routes.js`; old path `backend/backend_routes_compliance.js` is a compatibility re-export.
- Facilities: `backend/routes/facilities.routes.js`; old path `backend/backend_routes_facilities.js` is a compatibility re-export.
- Inspections: `backend/routes/inspections.routes.js`; old path `backend/backend_routes_inspections.js` is a compatibility re-export.

EMS-0027 completed the Units route move; EMS-0028 optimized the read-only Compliance PCR Review query; EMS-0029 completed the Compliance route move. EMS-0030 completed the Facilities path migration and EMS-0031 completed the Inspections path migration at `1d3d4948cb667471fa0240bb6b199a8b07e63415`. The Inspections alias remains, with its canonical route mounted after QA and before Facilities. EMS-0031 is the latest published static report: 173 files, 101 source modules, 104 dependency files, 196 resolved dependencies, 0 unresolved imports and 0 broken local Markdown links.

See [`ENTRYPOINT_AUDIT_MODEL.md`](ENTRYPOINT_AUDIT_MODEL.md) for the exact group definitions and interpretation. See [`UNITS_ROUTER_MIGRATION_REVIEW.md`](UNITS_ROUTER_MIGRATION_REVIEW.md) for the EMS-0027 move and its regression/compatibility gates. Pending `uploads/` packages and historical `releases/` material are excluded from active reference scanning.

## Limitations and safe interpretation

This is a static scanner, not a complete JavaScript parser, shell interpreter, bundler or runtime tracer. Computed imports, runtime reflection, generated paths, runtime database values, dynamic registration, framework conventions, arbitrary CSS asset URLs and names assembled from strings may not be resolved. Remote Markdown targets and every heading anchor are not fully validated. Complex package scripts and workflow wrappers require manual inspection.

A module reported as not statically reachable from configured groups is a **manual-review candidate only**, never a deletion recommendation. A module outside production runtime may still be required by operations or tests. Before removing, renaming or moving anything, inspect dynamic/runtime registration, package scripts, workflow references, Vite configuration, test discovery, SQL references, project maps, generated assets and actual browser behavior.

## Backend route migration status

The production route implementations for Incidents, Fleet, Schedule, Units, Compliance, Facilities and Inspections live at their canonical paths under `backend/routes/`. `backend/server.js` imports each canonical module and preserves its established `/api` mount position. Each old flat path remains a one-line compatibility re-export as a precaution for opaque computed/runtime consumers that a static text/import scan cannot conclusively rule out. Aliases have no separate business logic. Remove an alias only after manual dynamic-reference review and regression tests establish that no consumer remains, then use Protocol v3's exact checksum-verified deletion process.



EMS-0025 added `backend/tests/schedule-api.test.js`; the corrected fixture keeps login `users.user_id` separate from generated `crew_members.crew_member_id`. EMS-0026 completed the Schedule move and published its post-migration audit. EMS-0027 moves the Units implementation and includes a module-location test for canonical/legacy identity plus server registration order.
