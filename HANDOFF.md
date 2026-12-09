<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0021","release_sequence":21,"revision":21} -->
# EMS Handoff — Current Project State

Start here for every development session. This is the concise operating snapshot. Follow the permanent rules in [`AGENTS.md`](AGENTS.md), the human navigation guide in [`PROJECT_MAP.md`](PROJECT_MAP.md), and the relevant manuals listed in [`docs/README.md`](docs/README.md).

## 0.1 Verify public source and `main` HEAD

Resolve the full 40-character `main` commit before reading or preparing a release.

1. **Preferred:** use `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main` or an equivalent Git fetch. Record the exact SHA.
2. **Public-web fallback:** open a cache-busted `https://github.com/n0nam3-bot/EMS/commit/main.patch?cachebust=<unique-value>`. The first `From <40-character-SHA>` line identifies the commit represented by that patch. Verify its subject, date and parent; do not infer HEAD from a cached branch page or upload commit.
3. Fetch every required file from a SHA-pinned raw URL: `https://raw.githubusercontent.com/n0nam3-bot/EMS/<SHA>/<path>`. Read `HANDOFF.md`, `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, `docs/architecture/SOURCE_INVENTORY.md`, `version.json`, `.ems-project.json`, the latest release receipt and the updater workflow.
4. Reconcile those files with the commit history, post-publication CI and live `/api/version` when relevant. A release receipt or green CI does not prove the Vercel deployment is serving that version.
5. If HEAD, version, registry, receipt or CI evidence disagree, stop and resolve the mismatch using immutable commit-pinned sources. Do not prepare a package from an ambiguous baseline.

## 1. Verified operating state

| Item | Verified state |
|---|---|
| Repository | [`n0nam3-bot/EMS`](https://github.com/n0nam3-bot/EMS), branch `main` |
| Immutable pre-release baseline | `f38cfc51f3cc01fa68ad0ef85eb9916d51126cdf` — EMS-0020 validated apply commit |
| Current application version after this release | EMS-0021 · sequence 21 · backend build 20 |
| Current HANDOFF marker | EMS-0021 · revision 21 |
| Previous release evidence | `releases/EMS-0020/deployment-receipt.json`; EMS CI #81 (run `48287188924`) passed on the EMS-0020 apply commit |
| EMS-0021 receipt | `releases/EMS-0021/deployment-receipt.json` — inspect the published receipt for actual candidate-preflight results |
| EMS-0021 post-publication CI | Verify the exact EMS CI run for the EMS-0021 apply commit in GitHub Actions; do not assume a run ID |
| Next work | Complete the incident-router reference matrix and regression plan before any source move |

EMS-0021 advances the application sequence while keeping backend build marker 20. The exact post-publication CI outcome must be verified in Actions. Vercel production deployment and the live `/api/version` response have not been independently confirmed. Do not claim which version is currently serving production.

## 2. Current repository audit

The durable report is [`docs/architecture/audits/EMS-0020-reference-audit.md`](docs/architecture/audits/EMS-0020-reference-audit.md). At EMS-0020 it recorded:

- 140 repository files and 84 source modules scanned.
- 169 resolved static relative dependencies and zero unresolved relative imports.
- 117 Markdown links checked and zero unresolved local links.
- Separate, overlapping graphs: 57 production-runtime modules, 38 operations modules and 73 test modules.

These groups overlap; their module counts must not be added as unique file totals. The scan follows statically discoverable JS/JSX imports, literal dynamic imports/`require`, CSS/SCSS `@import`, configured workflow entrypoints, direct `node` package-script commands and configured test roots. It does not prove that every computed/runtime reference or browser behavior has been captured.

Manual findings to preserve:

- `backend/api-client.js` is reached by backend tests. `backend/migrate.js` is both the `npm run migrate` operational entrypoint and a backend-test dependency. Neither is an unused-file candidate.
- `backend/scripts/dev_token.js` is a development/testing-only JWT minting utility outside the configured groups. Retain it for now; never run it in production or commit its private key.
- Unmatched web patterns `web/*.test.*`, `web/*.spec.*` and `web/**/*.spec.*` currently correspond to no matching files. The active `web/**/*.test.*` pattern discovers the existing web tests. Recheck these if test layout changes.
- `backend/backend_routes_example.js` is the active incident/call/assignment/mutual-aid router mounted by `backend/server.js`. It has 23 configured references. Its filename is misleading; it is not unused and must not be renamed without a complete reference matrix and behavior regression tests.

Read [`docs/architecture/ENTRYPOINT_AUDIT_MODEL.md`](docs/architecture/ENTRYPOINT_AUDIT_MODEL.md) and [`docs/architecture/REFERENCE_AUDIT.md`](docs/architecture/REFERENCE_AUDIT.md) before interpreting audit output.

## 3. Architecture and safety boundaries

- Maintain one active application tree. `backend/` and `web/` are the application roots. `releases/` stores release evidence and narrowly justified backups; it is not a second runnable application. `uploads/` is the single pending ZIP inbox.
- `backend/server.js` and `web/src/main.jsx` remain stable composition roots while modules are moved incrementally behind them.
- PostgreSQL is authoritative for agency data. Preserve restricted runtime roles, RLS, server-side tenant context, MFA/session controls, audit integrity, immutable incident history and mutual-aid privacy.
- Do not trust client-supplied tenant/user IDs as authorization context. Frontend visibility is not authorization.
- Do not change dispatch permissions, clinical access boundaries, authentication behavior or tenant isolation under unrelated work. Permission changes remain deferred.
- Routine structural/documentation releases declare `requires_database=false`. Any DDL requires an explicit manifest declaration, disposable upgrade tests and separate owner approval.
- Realtime remains a metadata-only invalidation hint. Authenticated REST/database reads and polling/reconciliation remain authoritative.
- Use invented/demo data only. EMS is not approved for real patient or staff information.

## 4. Target architecture status

The proposed destination and migration contract is [`docs/architecture/TARGET_ARCHITECTURE.md`](docs/architecture/TARGET_ARCHITECTURE.md). It is a design proposal, not a statement that these destination folders already exist. EMS-0020 changed audit tooling only; it did not move or rename application modules.

EMS-0021 is the documentation-only release that reconciles this HANDOFF, publishes the architecture contract, synchronizes human navigation/inventory/roadmap, and corrects the backend README health marker from 14 to the source-confirmed build 20. No application source, SQL, permission or updater workflow changes are included.

## 5. Known technical debt and deferred decisions

- The incident router is the first likely backend migration candidate, but its final path and migration scope must follow the architecture document and full 23-reference review. Proposed target: `backend/routes/incidents.routes.js`.
- `web/src/EMSChromeEnhancements.jsx`, `DispatchReliability.jsx`, `dispatch_reliability.js` and `appearance_light_fixes.css` are active; do not treat similar names or supplemental styles as duplication.
- The EMS-0020 `backend/README.md` health marker said 14 while `backend/server.js` and root `version.json` confirmed 20. EMS-0021 corrects the documentation; backend build marker remains 20.
- Session storage in `localStorage`, lack of a final dispatch permission matrix, incomplete clinical encryption/key management, incomplete ePCR workflows, audit anchoring/coverage, and lack of independent security/operational readiness review remain known gaps. Do not represent EMS as ready for real patient/staff data.

## 6. Verification and delivery evidence

Verified from the public repository at the EMS-0020 source baseline:

- EMS-0020 Protocol v3 candidate preflight passed, including backend/PostGIS tests, web tests and production build; source publication succeeded.
- EMS CI #81 passed on `f38cfc51f3cc01fa68ad0ef85eb9916d51126cdf`, including backend/PostgreSQL 16/PostGIS tests and web tests/build.
- EMS-0021 package preparation included local ZIP integrity, exact-member, Protocol v3 manifest, payload SHA-256, version/HANDOFF-marker, safety-scope and documentation-link checks. These local checks are not the hosted candidate preflight or full repository test suite.
- Before any source migration, inspect the EMS-0021 deployment receipt and the exact post-publication EMS CI run on its apply commit; both must be successful. Vercel deployment, live `/api/version` and owner/browser acceptance remain separate checks and are not inferred from CI.

For every release, list only commands actually executed and their observed results. Do not conflate local package checks, candidate preflight, post-publication CI, Vercel deployment, live version confirmation or owner acceptance.

## 7. Reproducible project checks

From the repository root:

```bash
node scripts/check-project-map.mjs
node scripts/check-repository-references.mjs
```

Backend tests require an empty disposable PostgreSQL 16 + PostGIS database. The backend suite can drop `public` schema and reset the test runtime-role password; never point it at production or any valuable database:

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

For an ordinary release, provide exactly one schema-v3 ZIP named `EMS-####-<lowercase-title-slug>.zip`. Upload that ZIP directly into `uploads/` using the GitHub web interface on a phone and commit to `main`. Do not extract it, upload inner files individually, use local Git, use a root `ems-update.zip`, or manually click **Run workflow**. Normal `uploads/` commits trigger Protocol v3 automatically. Exactly one pending ZIP is allowed.

Never put `.github/workflows/` in an ordinary package. Never weaken base-commit ancestry, changed-target hash, archive-membership, registry merge, HANDOFF backup or database approval guards to force a release.

## 9. Next action

After EMS-0021 candidate preflight and post-publication CI pass, complete the incident-router reference matrix and behavior regression plan at the current immutable source SHA. Verify imports, runtime registrations, workflow/package commands, test discovery, all 23 known references, map/docs links and router mount order. Only then prepare one isolated source migration release. Do not bundle other backend domains, frontend folder moves, stylesheet consolidation, permissions or database changes with it.
