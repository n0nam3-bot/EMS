# EMS repository reference audit — EMS-0020

- Files scanned: **140**
- Source modules scanned: **84**
- Dependency files scanned (source + styles): **87**
- Style modules scanned: **3**
- Static relative dependencies resolved: **169**
- Unresolved relative imports: **0**
- Markdown links checked: **117**
- Unresolved local Markdown links: **0**

> Reachability is separated by entrypoint class. A module outside production runtime may still be required by an operational command or test. No static result alone authorizes deletion.

## Entrypoint groups

### production-runtime

- Root files: **2**
- Reachable modules: **57**
- Root: `backend/server.js`
- Root: `web/src/main.jsx`

### operations

- Root files: **7**
- Reachable modules: **38**
- Root: `backend/migrate.js`
- Root: `backend/scripts/bootstrap.js`
- Root: `backend/scripts/bootstrap_platform.js`
- Root: `backend/scripts/run_upgrade.js`
- Root: `backend/server.js`
- Root: `scripts/check-project-map.mjs`
- Root: `scripts/check-repository-references.mjs`

### tests

- Root files: **18**
- Reachable modules: **73**
- Root: `backend/tests/api-client.test.js`
- Root: `backend/tests/auth-admin.test.js`
- Root: `backend/tests/dispatch-lifecycle.test.js`
- Root: `backend/tests/geocode.test.js`
- Root: `backend/tests/isolation.test.js`
- Root: `backend/tests/manning.test.js`
- Root: `backend/tests/platform-release-manager.test.js`
- Root: `backend/tests/project-map.test.js`
- Root: `backend/tests/repository-entrypoint-audit.test.js`
- Root: `backend/tests/repository-reference-audit.test.js`
- Root: `backend/tests/version-source.test.js`
- Root: `web/src/__tests__/appearance_preferences.test.js`
- Root: `web/src/__tests__/audit_console.test.jsx`
- Root: `web/src/__tests__/dispatch_capability.test.js`
- Root: `web/src/__tests__/dispatch_reliability.test.js`
- Root: `web/src/__tests__/ems_version.test.jsx`
- Root: `web/src/__tests__/release_manager.test.jsx`
- Root: `web/src/__tests__/render.test.jsx`
- Unmatched configured pattern: `web/*.test.*`
- Unmatched configured pattern: `web/*.spec.*`
- Unmatched configured pattern: `web/**/*.spec.*`

## Package-script entrypoints

The auditor recognizes only direct `node <file>` package-script commands. Complex shell wrappers remain manual-review items. CSS/SCSS literal `@import` dependencies are included in the dependency graph.

- `backend/package.json` script `migrate` → `backend/migrate.js`
- `backend/package.json` script `start` → `backend/server.js`

## Modules not statically reachable from any configured group — 1 manual-review candidate(s)

> These are review candidates, not deletion recommendations. Computed imports, runtime reflection, framework conventions, generated paths, SQL references and external integrations still require manual review.

- `backend/scripts/dev_token.js`

## Modules outside production runtime — 26

> This list intentionally includes operational and test-only modules. It must not be interpreted as an orphan list.

- `backend/api-client.js`
- `backend/migrate.js`
- `backend/scripts/bootstrap_platform.js`
- `backend/scripts/bootstrap.js`
- `backend/scripts/dev_token.js`
- `backend/scripts/run_upgrade.js`
- `backend/scripts/upgrade_dispatch.js`
- `backend/scripts/upgrade.js`
- `backend/tests/api-client.test.js`
- `backend/tests/auth-admin.test.js`
- `backend/tests/dispatch-lifecycle.test.js`
- `backend/tests/geocode.test.js`
- `backend/tests/isolation.test.js`
- `backend/tests/manning.test.js`
- `backend/tests/platform-release-manager.test.js`
- `backend/tests/project-map.test.js`
- `backend/tests/repository-entrypoint-audit.test.js`
- `backend/tests/repository-reference-audit.test.js`
- `backend/tests/version-source.test.js`
- `web/src/__tests__/appearance_preferences.test.js`
- `web/src/__tests__/audit_console.test.jsx`
- `web/src/__tests__/dispatch_capability.test.js`
- `web/src/__tests__/dispatch_reliability.test.js`
- `web/src/__tests__/ems_version.test.jsx`
- `web/src/__tests__/release_manager.test.jsx`
- `web/src/__tests__/render.test.jsx`

## Configured filename references

### `backend/backend_routes_example.js` — 23 reference(s)

- test: `backend/tests/repository-reference-audit.test.js:133`
- test: `backend/tests/repository-reference-audit.test.js:137`
- test: `backend/tests/repository-reference-audit.test.js:174`
- test: `backend/tests/repository-reference-audit.test.js:176`
- test: `backend/tests/repository-reference-audit.test.js:202`
- test: `backend/tests/repository-reference-audit.test.js:204`
- test: `backend/tests/repository-reference-audit.test.js:225`
- documentation: `docs/architecture/audits/EMS-0019-reference-audit.md:13`
- documentation: `docs/architecture/REFERENCE_AUDIT.md:53`
- documentation: `docs/architecture/SOURCE_INVENTORY.md:114`
- documentation: `docs/architecture/SOURCE_INVENTORY.md:138`
- documentation: `docs/roadmap/ROADMAP.md:31`
- documentation: `HANDOFF.md:115`
- documentation: `HANDOFF.md:140`
- documentation: `HANDOFF.md:168`
- documentation: `PROJECT_MAP.md:40`
- documentation: `PROJECT_MAP.md:133`
- repository configuration or tooling: `project-map.json:22`
- repository configuration or tooling: `project-map.json:138`
- repository configuration or tooling: `project-map.json:169`
- repository configuration or tooling: `project-map.json:237`
- repository configuration or tooling: `scripts/repository-audit.config.json:28`
- application source: `backend/server.js:32`

### `web/src/EMSChromeEnhancements.jsx` — 9 reference(s)

- documentation: `docs/architecture/audits/EMS-0019-reference-audit.md:46`
- documentation: `docs/architecture/SOURCE_INVENTORY.md:115`
- documentation: `docs/roadmap/ROADMAP.md:32`
- documentation: `HANDOFF.md:116`
- documentation: `PROJECT_MAP.md:90`
- repository configuration or tooling: `project-map.json:53`
- repository configuration or tooling: `project-map.json:265`
- repository configuration or tooling: `scripts/repository-audit.config.json:29`
- application source: `web/src/main.jsx:8`

### `web/src/DispatchReliability.jsx` — 9 reference(s)

- documentation: `docs/architecture/audits/EMS-0019-reference-audit.md:36`
- documentation: `docs/architecture/SOURCE_INVENTORY.md:116`
- documentation: `HANDOFF.md:116`
- documentation: `PROJECT_MAP.md:91`
- repository configuration or tooling: `project-map.json:54`
- repository configuration or tooling: `project-map.json:176`
- repository configuration or tooling: `project-map.json:266`
- repository configuration or tooling: `scripts/repository-audit.config.json:30`
- application source: `web/src/main.jsx:9`

### `web/src/dispatch_reliability.js` — 9 reference(s)

- documentation: `docs/architecture/audits/EMS-0019-reference-audit.md:64`
- documentation: `docs/architecture/SOURCE_INVENTORY.md:116`
- documentation: `HANDOFF.md:116`
- documentation: `PROJECT_MAP.md:91`
- repository configuration or tooling: `project-map.json:55`
- repository configuration or tooling: `project-map.json:177`
- repository configuration or tooling: `project-map.json:267`
- repository configuration or tooling: `scripts/repository-audit.config.json:31`
- application source: `web/src/main.jsx:10`

### `web/src/appearance_light_fixes.css` — 7 reference(s)

- documentation: `docs/architecture/audits/EMS-0019-reference-audit.md:56`
- documentation: `docs/architecture/SOURCE_INVENTORY.md:117`
- documentation: `HANDOFF.md:116`
- repository configuration or tooling: `project-map.json:52`
- repository configuration or tooling: `project-map.json:261`
- repository configuration or tooling: `scripts/repository-audit.config.json:32`
- application source: `web/src/main.jsx:6`

## Unresolved references

No unresolved literal relative imports or local Markdown targets were found.

_Read-only static audit. No source files were moved, renamed or deleted._

