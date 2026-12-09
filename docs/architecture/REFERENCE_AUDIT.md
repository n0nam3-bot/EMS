# Repository Reference Audit

This is the operating guide for EMS's read-only static dependency and reference scanner. The scanner helps establish relationships before a rename, move or cleanup; it is not permission to delete files.

## Run the audit

From the repository root:

```bash
node scripts/check-repository-references.mjs
```

The complete backend test suite also runs the repository audit:

```bash
cd backend
npm test
```

## Where hosted results are saved

During Protocol v3 candidate preflight, `backend/tests/repository-entrypoint-audit.test.js` writes the complete EMS-0020 report to both:

- the GitHub Actions `run` job summary; and
- the versioned repository report [`audits/EMS-0020-reference-audit.md`](audits/EMS-0020-reference-audit.md).

The report file is included as a manifest-listed create target. The backend test generates its contents during candidate preflight; the updater stages manifest-listed files only after backend tests, web tests and the production build pass. If a later candidate check fails, the generated report is not published as source.

The older [`audits/EMS-0019-reference-audit.md`](audits/EMS-0019-reference-audit.md) remains a historical snapshot. It records the prior production-root-only view and must not be confused with the expanded EMS-0020 report.

## What the scanner checks

- Literal relative JavaScript/JSX/TypeScript imports and exports.
- Literal dynamic `import("./path")` and CommonJS `require("./path")` calls.
- quoted or unquoted CSS/SCSS `@import` dependencies in the static module graph.
- Local Markdown links.
- Configured filename mentions with exact file and line references.
- Separate static reachability graphs for production runtime, operations and test discovery.
- Simple direct `node <file>` commands in package scripts, plus explicitly configured workflow entrypoints.

The current configuration identifies `backend/server.js` and `web/src/main.jsx` as production roots. It separately includes the Protocol v3 workflow's upgrade/bootstrap entrypoints, repository checking scripts, backend test patterns and web Vitest test/spec patterns. `backend/migrate.js` is discovered from the backend package's `migrate` script.

See [`ENTRYPOINT_AUDIT_MODEL.md`](ENTRYPOINT_AUDIT_MODEL.md) for the exact group definitions and interpretation. Pending `uploads/` packages and historical `releases/` material are excluded from active reference scanning.

## Limitations and safe interpretation

This is a static scanner, not a complete JavaScript parser, shell interpreter, bundler or runtime tracer. Computed imports, runtime reflection, generated paths, runtime database values, dynamic registration, framework conventions, arbitrary CSS asset URLs and names assembled from strings may not be resolved. Remote Markdown targets and every heading anchor are not fully validated. Complex package scripts and workflow wrappers require manual inspection.

A module reported as not statically reachable from configured groups is a **manual-review candidate only**, never a deletion recommendation. A module outside production runtime may still be required by operations or tests. Before removing, renaming or moving anything, inspect dynamic/runtime registration, package scripts, workflow references, Vite configuration, test discovery, SQL references, project maps, generated assets and actual browser behavior.

## First naming candidate

`backend/backend_routes_example.js` is the real incident, call lifecycle, assignment and mutual-aid router mounted by `backend/server.js`. A clearer destination name and location must be selected from the target architecture plan before changing it. The route must remain mounted, every dependent reference must be updated atomically, and route behavior must be covered by regression tests. Do not treat the filename as evidence that the router is disposable.
