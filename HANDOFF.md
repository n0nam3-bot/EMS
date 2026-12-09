<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0022","release_sequence":22,"revision":22} -->
# EMS Handoff — Current Project State

Start here for every development session. This is the concise operating snapshot. Follow [`AGENTS.md`](AGENTS.md), [`PROJECT_MAP.md`](PROJECT_MAP.md), and the manuals indexed in [`docs/README.md`](docs/README.md).

## 0.1 Verify public source and `main` HEAD

Resolve the full 40-character `main` commit before reading or preparing a release.

1. **Preferred:** use `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main` or an equivalent Git fetch. Record the exact SHA.
2. **Public-web fallback:** open a cache-busted `https://github.com/n0nam3-bot/EMS/commit/main.patch?cachebust=<unique-value>`. The first `From <40-character-SHA>` line identifies the represented commit. Verify subject, date and parent; do not infer HEAD from a cached branch page or upload commit.
3. Fetch required files from SHA-pinned raw URLs. Read `HANDOFF.md`, `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, `docs/architecture/SOURCE_INVENTORY.md`, `version.json`, `.ems-project.json`, the latest release receipt and `.github/workflows/update-and-setup.yml`.
4. Reconcile version, registry, receipt, commit history and post-publication CI. A green CI run does not prove Vercel is serving that version; verify live `/api/version` separately when relevant.
5. If evidence disagrees, stop and resolve it using immutable commit-pinned sources. Do not prepare from an ambiguous baseline.

## 1. Verified operating state

| Item | Verified state |
|---|---|
| Repository | [`n0nam3-bot/EMS`](https://github.com/n0nam3-bot/EMS), branch `main` |
| Immutable EMS-0021 baseline | `e808661c70ef645a66002dfd21a6eef46639c724` — validated EMS-0021 apply commit |
| Application version after this release | EMS-0022 · sequence 22 · backend build marker 20 |
| HANDOFF marker after this release | EMS-0022 · revision 22 |
| EMS-0021 post-publication CI | EMS CI #82, run `48294231736`, passed on `e808661c70ef645a66002dfd21a6eef46639c724` |
| EMS-0022 receipt and post-publication CI | Inspect the exact `releases/EMS-0022/deployment-receipt.json` and CI run after publication; do not invent a run ID or claim success before Actions confirms it |
| Vercel/live version | Production deployment and live `/api/version` are not independently confirmed by these source/CI records |

EMS-0021 is the completed documentation/architecture baseline. EMS-0022 is the incident-router review and API regression-test gate described below. The application backend build marker remains 20; this release does not change backend runtime implementation.

## 2. Audit baseline and manual findings

The durable static audit is [`docs/architecture/audits/EMS-0020-reference-audit.md`](docs/architecture/audits/EMS-0020-reference-audit.md). It reported 140 repository files, 84 source modules, 169 resolved static relative dependencies, zero unresolved relative imports, 117 checked Markdown links and zero unresolved local links. Its production-runtime (57), operations (38) and test (73) graphs overlap; do not add them as unique file counts.

The audit follows configured JS/JSX imports, literal dynamic imports/`require`, CSS/SCSS `@import`, workflow entrypoints, direct `node` package-script commands and configured test roots. It does not prove that every computed/runtime reference or browser behavior is captured.

Preserve these manual conclusions:

- `backend/api-client.js` is used by backend tests. `backend/migrate.js` is both the `npm run migrate` operational entrypoint and a backend-test dependency. Neither is unused.
- `backend/scripts/dev_token.js` is a local development/testing JWT utility outside configured groups. Retain it; never run it in production or commit private keys.
- Unmatched web test patterns are recorded in the EMS-0020 report. The active `web/**/*.test.*` pattern discovers the existing `web/src/__tests__/` tests; revisit scanner patterns if test layout changes.
- The incident router is active production code, not an example or orphan. The EMS-0020 report's historical 23-reference count and the current migration review are documented in [`INCIDENT_ROUTER_MIGRATION_REVIEW.md`](docs/architecture/INCIDENT_ROUTER_MIGRATION_REVIEW.md); do not treat that old count or its line numbers as a fresh EMS-0021 scan.

## 3. Architecture and safety invariants

- Maintain one active application tree. `backend/` and `web/` are application roots; `releases/` stores evidence and justified backups; `uploads/` is the single pending ZIP inbox.
- Keep `backend/server.js` and `web/src/main.jsx` as stable composition roots while moving modules behind them incrementally.
- PostgreSQL remains authoritative for agency data. Preserve restricted runtime roles, RLS, server-side tenant context, MFA/session controls, audit integrity, immutable incident history and mutual-aid privacy.
- Never trust client-supplied tenant/user IDs as authorization context. Frontend visibility is not authorization.
- Do not change dispatch permissions, clinical-access boundaries, authentication behavior or tenant isolation under unrelated work. Permission changes remain deferred.
- Routine structure/documentation releases declare `requires_database=false`. DDL requires explicit manifest declaration, disposable upgrade testing and separate owner approval.
- Realtime remains a metadata-only invalidation hint; authenticated REST/database reads and polling/reconciliation remain authoritative.
- Use invented/demo data only. EMS is not approved for real patient or staff information.

## 4. Architecture and current migration gate

The destination layout and migration contract are in [`TARGET_ARCHITECTURE.md`](docs/architecture/TARGET_ARCHITECTURE.md). It is a proposal for incremental moves, not a claim that every target folder already exists.

EMS-0021 published the reconciled HANDOFF, architecture contract, inventory/navigation/roadmap updates and backend README build-marker correction. EMS CI #82 passed on the exact EMS-0021 apply commit.

EMS-0022 adds [`backend/tests/incident-router-api-regression.test.js`](backend/tests/incident-router-api-regression.test.js) and [`INCIDENT_ROUTER_MIGRATION_REVIEW.md`](docs/architecture/INCIDENT_ROUTER_MIGRATION_REVIEW.md). The test covers incident detail visibility, missing/ungranted 404s, mutual-aid grant/revoke role gates, duration cap, identity redaction, shared-read audit and denied-action audit. The test passed local Node syntax validation only; execution against PostgreSQL 16 + PostGIS remains a hosted candidate-preflight gate.

**No incident-router source move is included in EMS-0022.** The current route path and mount order remain unchanged. Only after EMS-0022 candidate preflight and exact post-publication CI pass should EMS-0023 perform the one atomic move to `backend/routes/incidents.routes.js`.

## 5. Known technical debt and deferred decisions

- The router migration must preserve route definitions, default export, `requireAuth`, `requireRole`, tenant context, audit writes, redaction, transaction boundaries and the current server registration order. Its five sibling imports require one-level-up relative paths at the target location.
- The EMS-0020 scanner's 23-reference count is preserved as a historical snapshot. The exact current reference set must be regenerated from the EMS-0022 candidate source before EMS-0023; do not reuse EMS-0020/EMS-0021 line numbers. Historical EMS-0019/EMS-0020 audit reports must remain immutable snapshots.
- `backend/scripts/dev_token.js` remains local-only pending separate review.
- Browser `localStorage` session storage, the unapproved final dispatch permission matrix, incomplete clinical encryption/key management and ePCR workflow gaps, audit anchoring/coverage, and lack of independent security/operational readiness review remain open. Do not represent EMS as ready for real patient/staff data.

## 6. Verification and delivery evidence

Verified baseline evidence:

- EMS-0020 candidate preflight and EMS CI #81 passed on its exact apply commit.
- EMS-0021 Protocol v3 candidate preflight passed; EMS CI #82 passed on `e808661c70ef645a66002dfd21a6eef46639c724`, including PostgreSQL 16/PostGIS backend tests and web tests/build.
- EMS-0022 package preparation checks are limited to local syntax and archive/manifest/hash/documentation consistency. The new PostgreSQL integration test, full backend suite, web tests/build and generated hosted audit remain pending candidate preflight.

For every release, record only commands actually executed and observed results. Keep local package checks, candidate preflight, post-publication CI, Vercel deployment, live version confirmation and owner/browser acceptance separate.

## 7. Reproducible project checks

From the repository root:

```bash
node scripts/check-project-map.mjs
node scripts/check-repository-references.mjs
```

Backend tests require an empty disposable PostgreSQL 16 + PostGIS database. The backend suite can drop the `public` schema and reset the test runtime-role password. Never use production, staging-with-data or another valuable database:

```bash
cd backend
npm ci --no-audit --no-fund
TEST_DATABASE_URL="postgres://<test-owner>:<test-password>@localhost:5432/<empty-disposable-db>" npm test
```

Frontend checks:

```bash
cd web
npm ci --no-audit --no-fund
npm test
npm run build
```

## 8. Mobile owner release procedure

For an ordinary release, provide exactly one schema-v3 ZIP named `EMS-####-<lowercase-title-slug>.zip`. Upload that ZIP directly into `uploads/` using GitHub's web interface on a phone and commit to `main`. Do not extract it, upload inner files individually, use local Git, use a root `ems-update.zip` or manually click **Run workflow**. A normal `uploads/` commit triggers Protocol v3 automatically. Exactly one pending ZIP is allowed.

Never include `.github/workflows/` in an ordinary package. Never weaken base-commit ancestry, changed-target hash, archive-membership, registry merge, HANDOFF or database-approval guards to force a release.

## 9. Next action

After EMS-0022 candidate preflight and post-publication CI both pass, prepare EMS-0023 as one atomic path-only migration: move the incident router to `backend/routes/incidents.routes.js`, update the server import and all active references/maps/tests/docs together, and declare deletion of the old path with its exact current base SHA-256. Preserve historical audit reports. Keep route mount order and behavior unchanged; do not bundle other domains, frontend moves, stylesheet changes, SQL, permissions or auth changes.

<!-- EMS-HANDOFF-RECONCILIATION:START -->
### HANDOFF merge reconciliation (automatically maintained)

Release **EMS-0022** merged cleanly with the current `main` handoff. The updater strips and regenerates the machine metadata marker separately from human text.
<!-- EMS-HANDOFF-RECONCILIATION:END -->
