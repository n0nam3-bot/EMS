# EMS Target Architecture and Migration Contract

**Verified source baseline:** `f38cfc51f3cc01fa68ad0ef85eb9916d51126cdf` — EMS-0020 apply commit  
**Application version:** EMS-0020 · sequence 20 · backend build marker 20  
**Audit source:** [`docs/architecture/audits/EMS-0020-reference-audit.md`](https://github.com/n0nam3-bot/EMS/blob/main/docs/architecture/audits/EMS-0020-reference-audit.md)

> This is a proposed destination and migration contract, not a claim that the target directories already exist. EMS-0020 changed audit tooling and documentation only; it did not move, rename or delete application modules.

## 1. Verified audit findings

The EMS-0020 persisted static audit reports:

| Measure | Result |
|---|---:|
| Repository files scanned | 140 |
| Source modules scanned | 84 |
| Dependency files scanned (source + styles) | 87 |
| Style modules scanned | 3 |
| Static relative dependencies resolved | 169 |
| Unresolved relative imports | 0 |
| Markdown links checked | 117 |
| Unresolved local Markdown links | 0 |
| Production-runtime reachable modules | 57 |
| Operations reachable modules | 38 |
| Test reachable modules | 73 |

These are overlapping reachability graphs, not disjoint file counts. A module can legitimately be reachable from more than one group.

The audit records 23 configured references to `backend/backend_routes_example.js`. This is the active incident/call/assignment/mutual-aid router mounted by `backend/server.js`; its filename is misleading, but it is not unused.

### Residual findings and their interpretation

- `backend/scripts/dev_token.js` is the one file not statically reachable from any configured group. Manual inspection shows it is a development/testing-only JWT minting utility that reads a locally generated private key. It is not a production endpoint or routine release command. **Retain it for now; do not run it in production, commit private keys, or treat the audit result as deletion approval.** The repository `.gitignore` excludes `*.pem` and `*.key`.
- The report lists unmatched patterns `web/*.test.*`, `web/*.spec.*` and `web/**/*.spec.*`. The configured `web/**/*.test.*` pattern discovers the existing web tests under `web/src/__tests__/`. The unmatched patterns currently correspond to no root-level tests and no web `*.spec.*` files. This is expected for the current layout, but must be reviewed if the test naming/layout changes.
- The web package runs `vitest run`; its Vite test configuration does not define a narrower custom `include` or `exclude`. Keep the scanner's test discovery aligned with Vitest's effective defaults.
- The audit is static. It does not trace arbitrary shell scripts, computed imports, reflection, dependency injection, generated paths, SQL-loaded code, arbitrary CSS `url()` assets, remote integrations or all runtime registrations. Browser behavior still requires acceptance testing.
- `backend/README.md` on the EMS-0020 baseline still says build marker 14, while `backend/server.js` and root `version.json` confirm build 20. EMS-0021 corrects that documentation mismatch in the same documentation release; it does not change the backend implementation or build marker.

## 2. Architecture principles

1. **One runnable application tree.** `backend/` and `web/` remain the only active application roots. `releases/` stores manifests, receipts, audit evidence and narrowly justified backups; `uploads/` remains the Protocol v3 inbox.
2. **Stable composition roots.** Keep `backend/server.js` and `web/src/main.jsx` as stable entrypoints. Move modules behind them in small slices.
3. **Business-domain ownership before folder cosmetics.** A file moves only after its responsibility, callers, imports, tests, operational use and runtime contract are understood.
4. **One cohesive migration per release.** Do not combine backend route moves, frontend console moves, stylesheet consolidation, permission changes and schema work.
5. **No duplicated business logic.** A temporary re-export shim is acceptable only when a real consumer requires it and an explicit removal condition is recorded.
6. **Server-side security remains authoritative.** Frontend visibility is not authorization. Preserve authenticated server identity, tenant context, PostgreSQL RLS, restricted runtime roles, MFA/session controls, audit integrity and mutual-aid privacy.
7. **Database history is load-bearing.** Do not casually move, reorder or rewrite migrations. Repository-structure releases declare no DDL.
8. **Realtime is non-authoritative.** Messages remain metadata-only invalidation hints; authenticated REST/database reads and reconciliation remain authoritative.
9. **Static reachability never authorizes deletion.** Every keep/rename/merge/remove action requires manual evidence and regression coverage.

## 3. Proposed destination layout

The following is a logical destination. Exact file assignments remain provisional until each module's complete contents and consumers are reviewed. Do not create empty folders merely to match this drawing.

```text
EMS/
├── backend/
│   ├── server.js                    # stable Express composition root
│   ├── routes/                      # HTTP routers grouped by business domain
│   ├── services/                    # domain operations and orchestration
│   ├── middleware/                  # request, session, role and tenant middleware
│   ├── infrastructure/              # database, audit, realtime, geocoding, integrations
│   ├── migrations/                  # ordered schema history; preserve order
│   ├── scripts/                     # bootstrap, upgrade and local-only operations
│   └── tests/                       # unit and disposable-DB integration tests
├── web/
│   ├── index.html                   # stable browser entry document
│   └── src/
│       ├── main.jsx                 # stable browser bootstrap
│       ├── app/                     # session-aware shell and view composition
│       ├── features/                # dispatch, ops, schedule, field, ePCR, QA, etc.
│       ├── shared/                  # API transport, shared components and map helpers
│       ├── appearance/              # theme preference logic and owned styles
│       ├── runtime/                 # shell/reliability instrumentation contracts
│       └── __tests__/               # browser/component regression tests
├── docs/                            # product, architecture, operations, quality, roadmap
├── scripts/                         # repository maps, reference scanner and checks
├── releases/                        # release receipts, manifests and evidence
├── uploads/                         # one pending Protocol v3 archive
└── .github/workflows/               # protected updater, CI and deployment automation
```

### Explicit restraints

- Do not create `backend/src/` without a concrete architectural benefit and a complete import plan.
- Do not move all 16 backend routers at once. A `routes/` directory may be populated incrementally while untouched routers remain at their current paths.
- Do not treat `DispatchReliability.jsx` and `dispatch_reliability.js` as duplicates; the former is UI and the latter is instrumentation/installation code.
- Do not remove `appearance_light_fixes.css`; it is imported by the browser bootstrap and has an active theme role.
- Do not consolidate theme state and theme CSS until ownership and browser behavior are separately mapped.

## 4. Backend domain boundaries

`backend/server.js` currently mounts 16 routers. Registration order matters: authentication and platform routes precede protected agency routes. The target `backend/routes/` area should eventually use explicit domain names such as:

| Current responsibility | Target concept | Required preservation |
|---|---|---|
| Authentication and MFA | `routes/auth.routes.js` | Login/session setup remains mounted before protected routes. |
| Platform administration | `routes/platform.routes.js` | Keep platform-administrator boundary separate from agency administration. |
| Incident, call, assignment and mutual aid | `routes/incidents.routes.js` | Preserve router authentication, role checks, tenant context, redaction, audit writes and dispatch events. |
| Agency administration/personnel | `routes/admin.routes.js` | Do not merge platform and agency privileges. |
| Units, schedule, fleet, inspections, facilities, location, QA/QI, PCR, compliance, reports and audit | Domain route modules | Move one cohesive domain at a time after tracing all consumers. |

Shared modules should be classified by actual ownership: database/RLS context, authentication/session, audit, dispatch lifecycle, geocoding, realtime, PCR access, version read model and platform release orchestration are distinct contracts. Do not combine them in one sweep.

## 5. Frontend domain boundaries

`web/src/main.jsx` is the browser bootstrap. `App.jsx` is the session-aware shell and currently composes 11 user-facing consoles. The eventual `features/` area should group a console with only the components, hooks and feature-specific API adapters it owns. Shared UI belongs in `shared/` only when at least two features genuinely consume the same abstraction.

Preserve these ownership distinctions:

- The API client is shared transport, not a replacement for backend authorization.
- Call intake, CallDraftTray and map/address helpers have cross-screen responsibilities and must be traced before moving.
- Theme preference logic and theme CSS are related but not interchangeable.
- Shell enhancement UI, reliability UI and reliability instrumentation are separate roles.
- Release Manager/version presentation belongs to platform/deployment responsibilities, not an ordinary dispatch feature.

Any appearance migration requires Dark and Light visual regression on desktop and phone. A successful Vite build alone does not establish usable contrast, date/time selection, map keys, dialog behavior or touch targets.

## 6. Migration gates

### Gate A — documentation baseline (EMS-0021)

EMS-0021 delivers this target architecture, replaces the EMS-0020 HANDOFF's nine auto-preserved overlap blocks with one coherent operating snapshot, preserves the exact live pre-cleanup document at the updater-generated release backup path, synchronizes `HANDOFF.md`, `PROJECT_MAP.md`, `docs/architecture/SOURCE_INVENTORY.md`, `docs/README.md` and `docs/roadmap/ROADMAP.md`, and corrects the backend README health marker to build 20. No application source, SQL, permission or workflow changes are included.

### Gate B — manual domain review

For each selected domain, inspect complete files at the current immutable commit and trace:

- static imports/exports, literal dynamic imports and `require`;
- computed/string-built paths and runtime registrations;
- `server.js` / `main.jsx` composition and registration order;
- test discovery, direct test imports, fixtures and mocked paths;
- package scripts, Vite configuration, workflow commands and generated assets;
- SQL references, triggers/functions and stored procedure callers where relevant;
- project maps, scanner configuration and documentation references;
- actual browser behavior for affected workflows.

### Gate C — first backend vertical slice

The incident router may be the first candidate because its current filename is misleading and its production mount is known. Before moving it, build a reference matrix for all 23 current references and add/confirm regression coverage for incident list/detail/events, call create/update/close, unit assignment/release, event history, mutual-aid grant/revoke, tenant redaction, audit logging and role-denied actions.

Move only that router in one release, update imports and relative paths, tests, scanner configuration, project maps, docs and HANDOFF atomically, and preserve its export, middleware and mount order. If a real external consumer needs the old path temporarily, use a small re-export shim with a dated removal condition.

### Gate D — remaining backend services

Move shared modules only after their dependency graph is documented. Keep migrations and SQL history stable. Do not refactor business logic in the same release as a path-only move.

### Gate E — frontend features

Move one console/feature slice at a time. Preserve `main.jsx`, session/shell behavior, API contracts and role-based navigation. Validate desktop, tablet and phone, both themes, loading/empty/error/recovery states and touch/focus behavior.

### Gate F — cleanup and acceptance

Remove shims or files only after manual reference review and tests prove no consumer remains. Finish with whole-repository map/reference/Markdown checks, backend/PostGIS CI, web tests/build, browser/phone acceptance, tenant/security regression, deployment evidence and live `/api/version` confirmation.

## 7. Release plan

| Release | Scope | Boundary |
|---|---|---|
| EMS-0020 | Entrypoint audit completeness | Published. Tooling/report only; no source path changes. |
| EMS-0021 | Target architecture and synchronized documentation baseline; clean HANDOFF overlap artifacts; correct backend README marker 14 to 20 | Included in this documentation-only release; no application source, SQL, permission or workflow changes. |
| EMS-0022 (separate) | Correct stale backend README build marker 14 to the verified build marker | Documentation-only correction, kept separate from architecture publication. |
| Later releases | One verified backend or frontend domain migration at a time | No unrelated rename/delete bundles; each release independently tested. |

The first source move should not be assumed to be EMS-0021. It follows only after EMS-0021 establishes the architecture baseline and the incident route behavior/reference matrix is complete. The next candidate can be scoped as EMS-0022 only after current-source review; release numbering must always be checked against the live registry immediately before packaging.

## 8. Release and safety contract

Every package remains one schema-v3 delta ZIP uploaded directly into `uploads/`. The manifest must use `project_registry.mode: merge_current`, match the exact archive filename/release ID/sequence, carry the exact HANDOFF base-member and SHA-256 metadata, and include the updated root `HANDOFF.md`. Ordinary source-file base hashes are derived from the manifest's Git `base_commit`; do not copy stale hashes. Never place `.github/workflows/` in an ordinary release package.

For each delivery, distinguish local checks, candidate preflight, post-publication CI, production deployment, live version confirmation and owner/browser acceptance. No real patient/staff data, secrets, credentials or production exports may enter source, ZIPs, tests or logs. No change to dispatch permissions, clinical access, tenant isolation or authentication behavior is included in these documentation/structure phases.
