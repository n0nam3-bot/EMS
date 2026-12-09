<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0018","release_sequence":18,"revision":18} -->
# EMS Handoff — Current Project State

> Start here in every new development chat. This is the current operational snapshot; detailed manuals are linked below. The complete prior HANDOFF is automatically preserved at `releases/EMS-0018/HANDOFF-BEFORE-CLEANUP.md`.

## 1. Project and release state

| Item | Verified record |
|---|---|
| Repository | <https://github.com/n0nam3-bot/EMS> — public, branch `main` |
| Live application | <https://ems-delta-indol.vercel.app/> |
| Source baseline | `821503c82e61c51b3fad2f01dc4798e7077a793c` — EMS-0017 apply commit, resolved from the cache-busted GitHub commit patch |
| Application baseline | EMS-0017 · sequence 17 · backend build 20 |
| HANDOFF baseline | Revision 17; package base SHA-256 `6990fa5cf79d25ad89e7a0d01b6ab2d976ce88803537b0003e624d4a1ad4f4b7`. Clean replacement preserves the actual current-main HANDOFF separately. |
| Release target | EMS-0018 · sequence 18 · backend build remains 20 |
| HANDOFF target | Revision 18 |
| Database | No DDL; `requires_database=false` |

The assistant-side Git clone/transport was unavailable during this audit. The immutable EMS-0017 apply commit patch and SHA-pinned raw source files were used instead. Do not rely on cached unqualified branch pages. Never ask the owner for a full repository ZIP or local Git work.

## 2. Verification state

- **[verified/source]** Root `version.json` and `.ems-project.json` record EMS-0017 / sequence 17 / HANDOFF revision 17.
- **[verified/receipt]** EMS-0017 has a permanent release receipt recording successful candidate preflight and source publication.
- **[verified/CI]** EMS CI #76 passed on the exact EMS-0017 apply commit `821503c82e61c51b3fad2f01dc4798e7077a793c`, including PostgreSQL 16/PostGIS backend tests and web tests/production build.
- **[unverified/production]** Vercel production deployment and live `GET /api/version` for EMS-0017 were not independently confirmed. Source publication and CI do not prove production deployment.
- **[current package]** EMS-0018 exposes the complete static reference audit in the candidate GitHub Actions job summary. It records the stale backend README health-build statement as an open documentation correction. Candidate preflight, publication and post-publication CI remain pending.
- **[owner-reported/failed candidate]** The first EMS-0018 candidate run completed 104 backend tests successfully and failed one repository-audit integration assertion. The assertion expected `backend/server.js` to reference `backend/backend_routes_example.js` at line 31. At the declared EMS-0017 base commit, the actual import is on line 32. This was a brittle test expectation, not a missing route import or application runtime failure. The audit fixture separately verifies accurate line-number reporting; the retry asserts the semantic import relationship and a valid positive line number instead of hard-coding a source line. The failed candidate did not publish EMS-0018 or advance the release registry. No database migration or runtime source change is involved in this correction.

## 3. What EMS is

EMS is a shared multi-tenant dispatch and operations platform for ground ambulance agencies. Current browser destinations include Dispatch, OPS, Schedule, Field Unit, ePCR, QA/QI, Reports, Audit Trail, Compliance, Team and Platform. A visible screen does not imply every workflow is complete, owner-accepted or approved for real operations. Use invented/demo data only; EMS is not approved for real patient or staff information.

## 4. Start with the right guide

- [`README.md`](README.md) — project introduction and navigation.
- [`AGENTS.md`](AGENTS.md) — permanent AI engineering, safety and release rules.
- [`PROJECT_MAP.md`](PROJECT_MAP.md) and [`project-map.json`](project-map.json) — source navigation.
- [`docs/README.md`](docs/README.md) — documentation index.
- [`docs/architecture/SYSTEM_OVERVIEW.md`](docs/architecture/SYSTEM_OVERVIEW.md) — system structure and data flow.
- [`docs/architecture/INVARIANTS.md`](docs/architecture/INVARIANTS.md) — rules that must not be broken.
- [`docs/architecture/SOURCE_INVENTORY.md`](docs/architecture/SOURCE_INVENTORY.md) — route, console and module ownership.
- [`docs/architecture/REFERENCE_AUDIT.md`](docs/architecture/REFERENCE_AUDIT.md) — reference scanner, hosted report and limitations.
- [`docs/roadmap/ROADMAP.md`](docs/roadmap/ROADMAP.md) — product and repository priorities.
- [`DEPLOYMENT.md`](DEPLOYMENT.md) — technical deployment configuration.
- [`docs/operations/OWNER_GUIDE.md`](docs/operations/OWNER_GUIDE.md) — phone-friendly upload instructions.
- [`docs/quality/TESTING_AND_ACCEPTANCE.md`](docs/quality/TESTING_AND_ACCEPTANCE.md) — safe tests and acceptance requirements.

## 5. Architecture and safety invariants

- One live application source tree on `main`; `releases/` stores metadata, receipts and documented backups, not duplicate runnable applications.
- Root `version.json` is the sole application-version authority. The backend, About EMS, Platform version display and Release Manager must agree.
- `.ems-project.json` is the Protocol v3 release/HANDOFF registry. Use `project_registry.mode: merge_current`; preserve its runtime history.
- Backend routes are composed by `backend/server.js`; middleware and route order are load-bearing.
- Browser startup is `web/index.html` → `web/src/main.jsx` → `App.jsx` and its active shell/reliability modules. Navigation visibility is not authorization.
- PostgreSQL is operational/clinical truth. Preserve restricted runtime roles, row-level security and server-side tenant context.
- Preserve authentication/MFA, authorization boundaries, audit integrity, immutable incident history and mutual-aid privacy. Permission changes remain deferred.
- Routine releases declare no DDL. Any DDL requires an explicit manifest declaration and separate owner approval.
- Never use real patient/staff information or place secrets in source, tests, logs, ZIPs or screenshots.
- Preserve the Release Manager, GitHub App integration and protected production deployment workflow.

## 6. Repository revamp progress

- **Phase 1 — Documentation foundation (EMS-0015):** published. The pre-cleanup HANDOFF is preserved in its release backup.
- **Phase 2 — Source inventory (EMS-0016):** published. Both source maps and the inventory describe backend route mounts, browser startup, console composition and shared modules.
- **Phase 2.1 — Static scanner (EMS-0017):** published. It checks literal relative imports/exports/require, local Markdown links, configured filename references and static reachability from `backend/server.js` and `web/src/main.jsx`.
- **Phase 2.2 — Full report visibility (EMS-0018):** prepared in this package. The backend audit test will write exact candidate paths/line numbers, unresolved links/imports and review-only reachability candidates to the hosted job summary.

The scanner cannot prove that a file is unused. Computed imports, reflection, generated paths, runtime values, framework conventions, package scripts and actual browser behaviour still require manual review. Do not delete a file solely because static reachability does not find it.

**First naming candidate:** `backend/backend_routes_example.js` is the real incident/call/assignment/mutual-aid router imported by `backend/server.js`; it is not an example. The preferred name is `backend/backend_routes_incidents.js`. Do not rename until the EMS-0018 hosted report and dynamic/runtime references are reviewed.

**Next step:** upload EMS-0018, inspect its candidate summary, produce a complete keep/rename/merge/remove matrix, and only then prepare an atomic source-path rename release.

## 7. Reproducible checks

From repository root:

```bash
node scripts/check-project-map.mjs
node scripts/check-repository-references.mjs
```

Backend tests require Node.js 26 and a fresh disposable PostgreSQL 16 + PostGIS database only:

```bash
cd backend
npm ci --no-audit --no-fund
TEST_DATABASE_URL="postgres://<test-owner>:<test-password>@127.0.0.1:5432/<empty-disposable-db>" npm test
```

Web tests/build:

```bash
cd web
npm ci --no-audit --no-fund
npm test
npm run build
```

Never point destructive tests at production, staging-with-data or another valuable database. In hosted candidate CI, review the backend test job summary for the full static reference matrix; this is separate from Vercel production verification.

## 8. EMS-0018 delivery scope

**Updated:** `HANDOFF.md`, `version.json`, `web/src/__tests__/ems_version.test.jsx`, `backend/tests/repository-reference-audit.test.js`, `docs/architecture/REFERENCE_AUDIT.md`, `docs/architecture/SOURCE_INVENTORY.md`, `docs/roadmap/ROADMAP.md` and `PROJECT_MAP.md`.

No runtime route implementation, source rename/deletion, database migration, permission change or protected workflow edit is included. The previous live HANDOFF is preserved byte-for-byte by the updater at `releases/EMS-0018/HANDOFF-BEFORE-CLEANUP.md`.
