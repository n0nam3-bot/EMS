# Repository Reference Audit

This guide explains what the automated repository reference scanner checks and what its output does **not** prove.

## Run it

From the repository root:

```bash
node scripts/check-repository-references.mjs
```

The same audit is exercised by the backend test suite:

```bash
cd backend
npm test
```

The scanner runs in the complete GitHub Actions checkout during release candidate testing. It reports all active references to the configured naming candidates, resolves literal relative module imports, reports local Markdown links and lists source modules that are not statically reachable from the declared runtime entrypoints.

## What it checks

- Literal relative JavaScript/JSX/TypeScript imports and exports.
- Literal dynamic `import("./path")` calls and literal CommonJS `require("./path")` calls.
- Local CSS `@import` references.
- Local Markdown links.
- Text references to the configured candidate filenames, grouped by source, tests, documentation, workflows/configuration and tooling.
- Static import reachability from `backend/server.js` and `web/src/main.jsx`.

Historical `releases/` backups and pending `uploads/` packages are intentionally excluded from active reference counts. They preserve historical names and must not force current code to keep obsolete compatibility paths.

## Important limitations

This is a static aid, not a complete JavaScript parser or proof that a file is unused. It cannot reliably resolve computed dynamic imports, reflection, generated paths, runtime database values, framework conventions or names assembled from strings. Its local Markdown-link check does not validate heading anchors on remote sites.

A file listed as not statically reachable is a **review candidate only**. Never delete it based on this output alone. Confirm runtime registration, bundler entrypoints, package scripts, workflow references, generated assets and browser behaviour first.

## First rename candidate

`backend/backend_routes_example.js` is the real incident/call/assignment/mutual-aid router mounted by `backend/server.js`. The preferred name is `backend/backend_routes_incidents.js`.

Do not perform that rename until the EMS-0017 candidate test has run against the complete repository and its references have been reviewed. The rename must update the server import, backend route catalogue, both project maps, source inventory, active documentation and any test/script references atomically. Historical release backups remain unchanged.

## Reading the report

- **Unresolved relative imports** are candidate-blocking errors and cause the scanner command/test to fail.
- **Unresolved local Markdown links** are reported for manual correction; they do not currently fail the release because some older docs intentionally link to paths handled by the documentation index or deployment system.
- **Modules not statically reachable** require manual investigation; they are not deletion recommendations.
- **Target references** show exact active files and line numbers that must be reviewed during a rename.

The source inventory and project maps remain human navigation tools. This scanner supplements them; it does not replace code review or tests.
