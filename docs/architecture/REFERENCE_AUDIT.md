# Repository Reference Audit

This is the operating guide for EMS's read-only static reference scanner. The scanner helps identify real dependencies and naming references before a rename or cleanup; it is not permission to delete files.

## Run the audit

From the repository root:

```bash
node scripts/check-repository-references.mjs
```

The full backend test suite also runs the audit against the complete checkout:

```bash
cd backend
npm test
```

## Where hosted results are saved

During the Protocol v3 candidate preflight, the backend reference-audit integration test writes the complete report to both:

- the GitHub Actions `run` job summary; and
- the versioned repository report [`audits/EMS-0019-reference-audit.md`](audits/EMS-0019-reference-audit.md).

The repository copy is created during backend candidate tests. The update workflow stages every manifest-listed path only after all backend tests, web tests and the production build pass. If a later candidate check fails, the generated report is not published as source.

The report includes scanned-file and source-module totals, resolved/unresolved literal relative imports, exact candidate filename references with file and line numbers, unresolved local Markdown links, and modules that are not statically reachable from the declared runtime entrypoints.

## What the scanner checks

- Literal relative JavaScript/JSX/TypeScript imports and exports.
- Literal dynamic `import("./path")` and CommonJS `require("./path")` calls.
- Local CSS `@import` references.
- Local Markdown links.
- Configured candidate filename mentions, grouped by source, tests, docs, workflows/configuration and tooling.
- Static reachability from `backend/server.js` and `web/src/main.jsx`.

Historical `releases/` backups and pending `uploads/` packages are excluded from active reference counts.

## Limitations and safe interpretation

This is a static scanner, not a complete JavaScript parser and not proof that a file is unused. Computed imports, runtime reflection, generated paths, runtime database values, framework conventions and names assembled from strings may not be resolved. Remote Markdown targets and every heading anchor are not fully validated.

A module reported as not statically reachable is a **manual-review candidate only**, never a deletion recommendation. Before removing or renaming anything, inspect dynamic/runtime registration, package scripts, Vite configuration, test discovery, SQL comments, workflow references, generated assets and actual browser behaviour.

## First naming candidate

`backend/backend_routes_example.js` is the real incident, call lifecycle, assignment and mutual-aid router mounted by `backend/server.js`. A clearer future name is `backend/backend_routes_incidents.js`. The rename must update all source imports, tests, project maps, docs and any runtime/config references atomically. Do not rename until the EMS-0019 persisted report has been reviewed.
