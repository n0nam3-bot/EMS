# NextReport Engine — EMS Technical Evaluation and Exit Gates

**Status:** EMS-0034 decision is applied. EMS-0035 contains an isolated, candidate-only POC runner pending hosted execution. NextReport is not approved as an EMS production dependency.

**EMS baseline:** EMS-0034 at `8b0be38eab8c0187b3d9a3d101936949ef9ecce9` (sequence 34, backend build 20).

**Upstream candidate:** `nextreport/engine`, source commit [`fb79bb5c9d4fd07548cf40ff43f49e4fa2517258`](https://github.com/nextreport/engine/commit/fb79bb5c9d4fd07548cf40ff43f49e4fa2517258), repository license MIT, reported package version 0.2.1. The upstream source snapshot and its package artifacts must be pinned and audited during the POC; do not use an unpinned `main` branch in a production build.

## 1. Decision

Evaluate NextReport as the first candidate for EMS Report Studio because its schema-driven, stateless TypeScript engine and React designer are directionally compatible with EMS. The decision is deliberately provisional.

The POC must run outside the live EMS application path, use invented data, and avoid adding a production dependency, upgrading EMS React, changing PostgreSQL schemas, or changing permissions. A successful static review is not an integration pass.

**Fallback is mandatory, not optional:** If NextReport cannot meet the acceptance gates below without disproportionate patching or destabilizing EMS, stop the integration. Evaluate another suitable open-source engine, or create a standalone EMS-owned reporting-engine repository with its own tests, CI, release/versioning and license review. Integrate that separate engine into EMS only after it has a stable package/API boundary. Do not keep NextReport merely because work has started.

## 2. License and distribution checks

The upstream repository and its relevant workspace package manifests declare MIT. MIT permits commercial embedding, modification and redistribution, subject to retaining the copyright and permission notice. This is not a substitute for a complete license audit:

- Audit every transitive dependency and all included assets/fonts before redistributing a built engine or shipping EMS.
- Preserve upstream copyright and MIT license notices in any fork, vendored source or redistributed package.
- Do not assume every monorepo package is published to npm just because the README documents `@nextreport/engine` installation.
- Verify exact npm tarballs, package contents, exports, dependency declarations and `workspace:*` resolution. The upstream root `package.json` is marked `private: true`; the designer/viewer packages reference internal workspace packages. The clean publication/distribution boundary is therefore an explicit POC gate.
- Pin an exact upstream commit and lockfile. Do not track floating upstream `main` in EMS.

References:
- [NextReport source at the evaluated commit](https://github.com/nextreport/engine/tree/fb79bb5c9d4fd07548cf40ff43f49e4fa2517258)
- [NextReport license](https://github.com/nextreport/engine/blob/fb79bb5c9d4fd07548cf40ff43f49e4fa2517258/LICENSE)
- [Designer package manifest](https://github.com/nextreport/engine/blob/fb79bb5c9d4fd07548cf40ff43f49e4fa2517258/packages/ui-designer/package.json)
- [Canvas package manifest](https://github.com/nextreport/engine/blob/fb79bb5c9d4fd07548cf40ff43f49e4fa2517258/packages/canvas/package.json)
- [Viewer package manifest](https://github.com/nextreport/engine/blob/fb79bb5c9d4fd07548cf40ff43f49e4fa2517258/packages/ui-viewer/package.json)

## 3. Current capability boundary (do not overstate it)

The evaluated README/source describes:

- Four component types: Text, Table, Image and Barcode/QR.
- Seven band types: Header, Detail, Footer, Group Header, Group Footer, Page Header and Page Footer.
- Nine documented expression functions: `formatCurrency`, `formatDate`, `formatNumber`, `sum`, `count`, `uppercase`, `lowercase`, `concat` and `if`.
- HTML rendering and PDF rendering through Puppeteer.
- JSON report definitions, JSON sample data, validation/preview/render APIs and template CRUD in the demo server.
- A React visual designer with toolbox, canvas, property editor, drag/drop, resize, keyboard shortcuts, undo/redo, zoom and preview.

The current upstream documentation still lists important capabilities as future work, including chart/shape/divider/signature components, nested-detail support, conditional band visibility, auto-height bands, a native PDF renderer, queued workers and database-backed template storage. CSV, Excel and DOCX are not established as implemented built-in renderers in the evaluated snapshot. The designer's full interaction maturity and mobile usability also remain unproven.

The upstream README contains inconsistent historical test-count statements in different sections. The POC must run the tests from the pinned source commit and record the observed result; do not copy a claimed test count into EMS as verified evidence.

## 4. EMS compatibility findings

EMS currently uses React and React DOM `^18.3.1` with Vite 5.4.21. The NextReport designer/viewer declare React 18/19 peer ranges, which looks compatible at first glance. However, the NextReport canvas package directly depends on `react-konva ^19.2.3`. React-Konva's compatibility guidance says React 18 projects should use the React-Konva 18 release line. Therefore the current canvas dependency is a concrete integration conflict until a tested adapter pin/patch or other clean fix is demonstrated.

The NextReport monorepo root is private and declares Node `>=24`; the EMS web package does not declare its own Node engine. Verify the actual EMS build/runtime environment before choosing any renderer or worker dependency. Do not upgrade EMS React or Node as part of this report-engine POC without a separate compatibility review.

The NextReport renderer/core architecture is stateless and accepts a report schema plus supplied JSON data. It does not itself provide unrestricted, tenant-aware EMS PostgreSQL querying. That separation is useful: EMS should own the secure data gateway and pass only authorized, normalized datasets into the report engine.

## 5. POC scope and acceptance gates

The POC should be a separate experiment/workspace, not a user-facing production feature. Start with synthetic incident, unit, inspection and billing-shaped records; these are invented fixtures, not real agency data.

### Gate A — source and package reproducibility

- Clone/fetch the exact upstream commit `fb79bb5c9d4fd07548cf40ff43f49e4fa2517258` in an isolated workspace.
- Verify repository and dependency license notices.
- Run the complete upstream install, build, lint, typecheck and test commands; capture actual versions and exit codes.
- Determine whether the designer, viewer, schema, core and renderers can be consumed as clean packages. Resolve or reject `workspace:*` packages based on actual tarballs/build artifacts, not assumptions.
- Lock all dependency versions and produce a reproducible build.

### Gate B — EMS frontend integration compatibility

- Mount the designer in a minimal React 18.3 + Vite harness matching EMS, without requiring Next.js App Router or a second React runtime.
- Test the React-Konva 19/React 18 mismatch. An acceptable solution may be a small, maintainable upstream patch/fork using a compatible React-Konva 18 adapter. Do not upgrade EMS React just to satisfy the candidate.
- Verify drag/drop, selection, resizing, property editing, save/load, preview, errors, keyboard operation and desktop/tablet/phone usability.
- Confirm designer code is isolated from the EMS production bundle until accepted.

### Gate C — rendering correctness

- Verify deterministic HTML and multipage PDF output for headers, footers, page numbering, tables, groups/subtotals, long text, images and barcodes.
- Test page overflow, repeated bands, empty datasets, locale/currency/date formatting, escaping and malformed expressions.
- Measure memory and duration for small, medium and large synthetic datasets.
- Confirm renderer operation under the actual intended Node/Vercel runtime and assess Puppeteer/Chromium deployment size, startup and resource requirements.

### Gate D — EMS data/security boundary

- The browser must never receive PostgreSQL credentials or connect directly to the database.
- EMS server code remains responsible for identity, tenant context, row-level security, report-role checks and column/data classification.
- A later EMS Data Explorer/SQL Studio may compose approved, read-only queries, but must execute server-side through allow-listed schemas/views, parameterized SQL, tenant-scoped transactions, permission checks, statement timeouts and row/size limits. No DDL, writes, unrestricted functions or client-supplied tenant identity.
- Report definitions may reference only registered data fields/functions. Do not execute arbitrary JavaScript or scripts from templates.
- Report runs and exports must be auditable: actor, tenant, template/version/hash, data source/metric version, filters/parameters (redacting secrets), timestamp, output type and output hash/identifier.
- Reproducibility must not override privacy, retention or deletion obligations. Do not promise immutable source data snapshots until a compliant retention model exists.

### Gate E — capability and product fit

- Test complex master/detail reports, subreports, formulas, reusable components, crosstabs, charts, conditional formatting, signatures, drill-down and template versioning against EMS use cases.
- Document which features are native, which need a small extension, and which would require a substantial fork.
- Test export requirements for PDF/PDF-A, Excel, CSV and DOCX separately; do not claim unsupported formats.
- Verify template schema versioning/migrations and cross-version rendering stability.

### Gate F — explicit go/no-go

Adopt NextReport only if the pinned build is reproducible, the designer runs cleanly in EMS's React/Vite stack, server rendering is reliable, necessary EMS features can be delivered without a large incompatible fork, dependency licensing is acceptable, performance is controlled, and tenant/privacy boundaries can be enforced outside the engine.

If any critical gate fails, record the failure and stop. The alternatives are (1) evaluate another mature open-source library with a better React 18 / Node / distribution fit, or (2) build an EMS-owned engine in a **separate repository** with independent CI, tests, schema/versioning and release history, then consume it from EMS through a stable package/API. Do not quietly move a failed experiment into production.

## 6. Explicit non-goals for this evaluation release

- No application source changes or production dependency additions.
- No React/Node platform upgrades.
- No PostgreSQL migrations, report tables or changes to roles/permissions.
- No unrestricted SQL feature exposed to users.
- No real patient, staff, billing or agency records in fixtures, screenshots or logs.
- No assumption that NextReport is the final engine.

## 7. EMS-0035 candidate-only POC implementation

The POC is implemented in `experiments/nextreport-poc/`. `backend/package.json` preserves the existing backend test command and its 120-second test timeout, then invokes `npm run test:nextreport-poc` only after the full backend/PostGIS suite succeeds. That script launches `experiments/nextreport-poc/run.mjs` as a separate Node process; it is not a `node:test` case and is therefore not subject to the test runner's global 120-second timeout.

The runner executes only when all of these are true: `GITHUB_ACTIONS=true`, `GITHUB_WORKFLOW=Update and set up`, `GITHUB_EVENT_NAME=push`, `GITHUB_REF=refs/heads/main`, and the candidate `version.json` is EMS-0035 / sequence 35. Local runs, post-publication `workflow_run` CI, any other workflow/ref/event and later releases exit cleanly before creating artifacts or making network calls.

The runner clones the exact upstream commit, installs pinned pnpm 10.33.0, runs upstream frozen install/build/lint/typecheck/tests, packs each `@nextreport/*` workspace package and checks tarball manifests for unresolved `workspace:` dependencies. It records npm registry availability separately from locally packable artifacts. It then creates a disposable `apps/ems-react18-poc` workspace inside the cloned upstream checkout, uses React/ReactDOM 18.3.1 + Vite 5.4.21, and applies `react-konva` 18.2.16 only as a temporary `pnpm` override in that throwaway clone. It builds the actual designer and renderer, installs Chromium in a temporary Puppeteer cache, mounts the designer at desktop/tablet/phone viewport sizes, records canvas/errors/overflow, and renders the invented 80-record EMS-like fixture to multi-page HTML/PDF. No clone, node_modules, build output, React-Konva override or generated report is written into EMS production application directories.

The POC has a 28-minute internal budget. The updater candidate job has a 50-minute maximum; its normal backend/PostGIS suite runs first, the bounded POC runs after that suite, and the candidate preflight then continues to web tests and production build. The runner records stage commands, exit codes, timings, logs, package information and gate outcomes to `$RUNNER_TEMP/ems-nextreport-poc/report.json`. The Actions summary captures gate outcomes, package distribution, npm registry visibility, React dependency resolution and diagnostic output tails so the key evidence remains visible after the temporary runner is discarded.

The POC is intentionally diagnostic and non-blocking for this experiment release: a recorded `NO_GO`, `INCONCLUSIVE` or `AUTOMATED_CHECKS_PASSED_MANUAL_ACCEPTANCE_PENDING` is a valid result. An unexpected runner exception is recorded as a critical `NO_GO` gate; inability to write the result report fails the candidate command so the evaluation cannot silently disappear. Automated checks do not replace manual drag/drop, selection, resize, properties, save/load, preview, keyboard, accessibility, touch, print-layout or owner acceptance. An automated pass is not approval to add NextReport to the EMS production bundle.

## 8. Evidence status and next decision

At package creation time, the hosted POC has **not yet executed**. Only source inspection and local syntax/package-structure validation have been performed. The next evidence must come from the EMS-0035 `Update and set up` candidate preflight. Review the Actions job summary and POC logs; distinguish upstream build/test, workspace packing, React 18/Vite mount, mobile overflow, HTML/PDF rendering and timeouts. If critical gates fail, stop and choose another open-source candidate or a separate EMS-owned engine repository. If automated gates pass, continue manual and licensing/operational acceptance; do not integrate into EMS production until those are signed off.
