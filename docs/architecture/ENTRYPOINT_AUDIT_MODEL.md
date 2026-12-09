# EMS Entrypoint Audit Model

This document explains how the read-only repository reference audit distinguishes production code from operational tooling and tests. It is evidence for future architecture decisions, not authorization to rename, move or delete files.

## Entrypoint groups

### Production runtime

The production graph starts at:

- `backend/server.js` — backend composition root;
- `web/src/main.jsx` — browser application bootstrap.

It follows statically discoverable relative imports, exports, literal dynamic imports, literal CommonJS `require()` calls, and quoted or unquoted CSS/SCSS `@import` dependencies. Style files imported by the browser bootstrap are therefore included in the same dependency walk.

### Operations

Operational code is not necessarily imported by the running web server. It can be launched by a release workflow or a package command instead. The configured workflow entrypoints are:

- `backend/scripts/run_upgrade.js` — existing-schema upgrade step;
- `backend/scripts/bootstrap.js` — company-owner setup/reset step, only when explicitly enabled;
- `backend/scripts/bootstrap_platform.js` — platform-administrator setup/reset step, only when explicitly enabled;
- `scripts/check-project-map.mjs` — repository-map validation;
- `scripts/check-repository-references.mjs` — this audit.

The scanner also discovers simple direct `node <file>` launches inside package `scripts` objects. For example, `backend/package.json` declares `migrate: node migrate.js`, so `backend/migrate.js` is included as an operational entrypoint. Complex shell wrappers, `npm`/`npx` indirection, framework launchers and computed commands are not interpreted as a shell; add their real entrypoints explicitly and review them manually.

### Tests

The test graph includes backend test files matching the backend Node test runner's `tests/*.test.js` command and web test/spec files matching Vitest's conventional `*.test.*` and `*.spec.*` names. Every discovered test file is treated as a root; imports from those tests are then traversed. Backend tests nested below `backend/tests/` are not part of the current npm script's direct glob; if that layout changes, update the runner and audit configuration together.

This is why `backend/api-client.js` and `backend/migrate.js` should not be mislabeled as unused merely because the production server does not import them: test and operational roots can legitimately reach them.

## Interpreting the report

- **Reachable from production runtime** means the static graph found a path from a production root.
- **Reachable from operations** means an operational command or configured workflow entrypoint reaches the module.
- **Reachable from tests** means a discovered test file reaches the module.
- **Outside production runtime** is an informational list. It intentionally includes operations and test-only modules; it is not an orphan list.
- **Not statically reachable from any configured group** means only that the configured static graph did not find a path. It is a manual-review candidate, never a deletion recommendation.
- **Unmatched configured patterns** must be reviewed. A pattern that stops matching after a directory or test-layout change can silently reduce coverage if it is ignored.

## Known limits

The scanner is not a JavaScript/TypeScript parser, bundler, shell interpreter or runtime tracer. It does not prove execution of computed imports, runtime reflection, dependency injection, route registration from generated data, `new URL()` asset references, SQL-loaded code, dynamic file paths, generated files, remote integrations or framework-specific conventions. It recognizes only simple package-script commands and the explicit workflow entrypoints configured in `scripts/repository-audit.config.json`.

Markdown reference checks are text-based and do not validate every heading anchor. CSS/SCSS imports are included in the dependency graph, but arbitrary CSS `url()` asset paths are not treated as module imports. Browser behavior still requires tests and owner acceptance.

## Safe migration rule

Before any path change, combine the latest persisted report with manual inspection of workflow commands, package scripts, test discovery, project maps, runtime registration, generated assets and browser behavior. A rename or move must update all dependent paths atomically and preserve behavior through regression tests. Do not bundle unrelated renames or deletes into the same release.
