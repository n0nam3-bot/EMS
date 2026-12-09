# Repository Reference Audit

This guide explains the repository's read-only static reference scanner, where to find its full hosted report, and what its findings do **not** prove.

## Run it locally

From the repository root:

```bash
node scripts/check-repository-references.mjs
```

The backend test suite runs the same audit against the complete checkout:

```bash
cd backend
npm test
```

## Where to find the full hosted report

During the EMS update candidate preflight, the backend reference-audit test writes a complete report to the GitHub Actions **job summary** and the test log. Open the successful `Update and set up` run, select its `run` job, and inspect the job summary. The report includes:

- scanned file and source-module totals;
- resolved and unresolved literal relative imports;
- the exact files and line numbers mentioning each configured naming candidate;
- unresolved local Markdown links;
- source modules not statically reachable from the declared runtime entrypoints, explicitly labelled **manual review only**.

The report deliberately lists paths and line numbers rather than copying source excerpts into CI output.

## What it checks

- Literal relative JavaScript/JSX/TypeScript imports and exports.
- Literal dynamic `import("./path")` calls and literal CommonJS `require("./path")` calls.
- Local CSS `@import` references.
- Local Markdown links.
- Text references to the configured candidate filenames, grouped by source, tests, documentation, workflows/configuration and tooling.
- Static import reachability from `backend/server.js` and `web/src/main.jsx`.

Historical `releases/` backups and pending `uploads/` packages are intentionally excluded from active reference counts.

## Important limitations

This is a static aid, not a complete JavaScript parser or proof that a file is unused. It cannot reliably resolve computed dynamic imports, reflection, generated paths, runtime database values, framework conventions or names assembled from strings. The local Markdown-link check does not validate heading anchors on remote sites.

A file listed as not statically reachable is a **review candidate only**. Never delete it based on this output alone. Confirm runtime registration, bundler entrypoints, package scripts, workflow references, generated assets, test discovery and browser behaviour first.

## First rename candidate

`backend/backend_routes_example.js` is the real incident/call/assignment/mutual-aid router mounted by `backend/server.js`. The preferred name is `backend/backend_routes_incidents.js`.

Do not perform that rename until the EMS-0018 hosted report has been reviewed. The rename must update the server import, backend route catalogue, both project maps, source inventory, active documentation and any test/script references atomically. Historical release backups remain unchanged.

## Interpreting results

- **Unresolved relative imports** are candidate-blocking errors and cause the backend test to fail.
- **Unresolved local Markdown links** are reported for manual correction; they do not currently fail the release.
- **Modules not statically reachable** require manual investigation; they are not deletion recommendations.
- **Target references** show exact active files and line numbers that must be reviewed during a rename.

The source inventory and project maps remain human navigation tools. This scanner supplements them; it does not replace code review or tests.
