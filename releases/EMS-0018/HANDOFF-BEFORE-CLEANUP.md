<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0017","release_sequence":17,"revision":17} -->
# EMS Handoff — Current Project State

> This is the short operational snapshot for the next developer or AI chat. Read this file first, then follow the linked manuals. Historical EMS-0015 HANDOFF content is preserved at `releases/EMS-0015/HANDOFF-BEFORE-CLEANUP.md`.

## 1. Project identity and verified source

| Item | Current record |
|---|---|
| Repository | <https://github.com/n0nam3-bot/EMS> — public, branch `main` |
| Live development URL | <https://ems-delta-indol.vercel.app/> |
| Verified source baseline | `d79eaece4e609c74b4165d33ae7f8fee0de09db1` — GitHub `commit/main.patch` resolved to the EMS-0016 apply commit. |
| Application at baseline | EMS-0016 · sequence 16 · backend build marker 20. |
| HANDOFF at baseline | Revision 16; SHA-256 `76861a65c13bd86f3b976b1aa621af08c3fca696ef6f11b3f45543c1deb1baf9`. |
| Release target | EMS-0017 · sequence 17 · backend build marker remains 20. |
| HANDOFF target | Revision 17. |
| Database change | None; no DDL is declared. |

### Source retrieval evidence

`git ls-remote` was attempted from the assistant-side environment and failed because GitHub DNS was unavailable. A cache-busted GitHub `commit/main.patch` response then resolved the exact apply commit `d79eaece4e609c74b4165d33ae7f8fee0de09db1` with subject `Apply EMS-0016 (validated EMS update)`. The immutable commit patch and pinned raw files were used to inspect the relevant baseline. Do not rely on an unqualified cached branch page. Do not ask the owner for a repository ZIP or local Git work.

The installed Protocol v3 updater derives ordinary target hashes from this `base_commit` and verifies ancestry. Rebuild if a target changes before upload; never weaken source integrity.

## 2. Release and verification state

- **[verified/source]** Root `version.json` is EMS-0016 / sequence 16 / backend build 20 at this baseline.
- **[verified/registry]** `.ems-project.json` records EMS-0016 as applied, HANDOFF revision 16, and `project_registry.mode: merge_current`.
- **[verified/receipt]** `releases/EMS-0016/deployment-receipt.json` records the EMS-0016 archive, source baseline, and candidate backend/PostgreSQL 16/PostGIS tests, web tests and production build passed. No database migration was required.
- **[owner]** The owner reported EMS-0016 was added. The `Apply EMS-0016` commit and permanent release receipt corroborate source publication.
- **[unverified]** Post-publication EMS CI for the exact EMS-0016 apply commit was not independently established in this audit. Earlier CI runs on EMS-0015/EMS-0014 commits are not substitutes.
- **[unverified]** Vercel production deployment and live `GET /api/version` for EMS-0016 were not independently confirmed. Source publication and candidate preflight do not prove production deployment.
- **[package-prepared]** EMS-0017 adds a repository-side static reference audit tool, fixture tests and navigation/documentation updates. Candidate preflight, publication and follow-up CI are pending.

## 3. What EMS is

EMS is a shared multi-tenant dispatch and operations platform for ground ambulance agencies. Current browser destinations are Dispatch, OPS, Schedule, Field Unit, ePCR, QA/QI, Reports, Audit Trail, Compliance, Team and Platform. A destination being present does not mean every workflow is complete, owner-accepted or approved for real operations. See [`docs/product/PRODUCT_OVERVIEW.md`](docs/product/PRODUCT_OVERVIEW.md) and [`docs/roadmap/ROADMAP.md`](docs/roadmap/ROADMAP.md).

## 4. Where to start

- [`README.md`](README.md) — human introduction and navigation.
- [`AGENTS.md`](AGENTS.md) — permanent engineering, safety and release rules.
- [`PROJECT_MAP.md`](PROJECT_MAP.md) and [`project-map.json`](project-map.json) — human/machine source navigation.
- [`docs/README.md`](docs/README.md) — documentation index by reader/task.
- [`docs/architecture/SYSTEM_OVERVIEW.md`](docs/architecture/SYSTEM_OVERVIEW.md) — architecture layers and data flow.
- [`docs/architecture/INVARIANTS.md`](docs/architecture/INVARIANTS.md) — non-negotiable constraints.
- [`docs/architecture/SOURCE_INVENTORY.md`](docs/architecture/SOURCE_INVENTORY.md) — backend/browser entrypoints and module ownership.
- [`docs/architecture/REFERENCE_AUDIT.md`](docs/architecture/REFERENCE_AUDIT.md) — static reference scanner and its limits.
- [`DEPLOYMENT.md`](DEPLOYMENT.md) — technical deployment/configuration.
- [`docs/operations/OWNER_GUIDE.md`](docs/operations/OWNER_GUIDE.md) — phone-friendly upload steps.
- [`docs/quality/TESTING_AND_ACCEPTANCE.md`](docs/quality/TESTING_AND_ACCEPTANCE.md) — test commands and safety.

## 5. Architecture and safety invariants

- One active application source tree on `main`; `releases/` stores metadata, receipts and narrowly justified backups, not runnable copies.
- Root `version.json` is the sole application-version authority. `backend/backend_version.js` validates it; `/api/version`, About EMS, Platform version display and Release Manager must agree.
- `.ems-project.json` is the Protocol v3 release/HANDOFF registry. Use `merge_current`; preserve history.
- Backend routes are composed in `backend/server.js`; route registration order and middleware are load-bearing.
- Browser startup is `web/index.html` → `web/src/main.jsx` → `App.jsx` and active shell/reliability modules. Navigation visibility is not authorization.
- PostgreSQL is operational/clinical truth. Preserve restricted runtime roles, row-level security and server-side tenant context.
- Preserve authentication/MFA, authorization boundaries, audit integrity, immutable incident history and mutual-aid privacy. Permission changes remain deferred.
- New tenant-owned tables require RLS, least-privilege grants/revokes, idempotent upgrades and restricted-role tests.
- Routine releases declare no DDL. Any DDL requires explicit manifest declaration and separate owner approval.
- Do not use real patient/staff information. Invented/demo data only; EMS is not approved for real operational data.
- Preserve Release Manager, GitHub App integration and protected deployment workflow.

## 6. Repository revamp status

**Phase 1 — Documentation foundation:** EMS-0015 published; its former HANDOFF is preserved byte-for-byte in `releases/EMS-0015/HANDOFF-BEFORE-CLEANUP.md`.

**Phase 2 — Source inventory and naming:** EMS-0016 documents the 16 backend route mounts, browser bootstrap, 11 consoles, shared services and naming candidates; it expands both project maps. It made no runtime source rename or deletion.

**Phase 2.1 — Reference audit tooling:** EMS-0017 adds `scripts/check-repository-references.mjs`, its configuration and backend test. It checks literal relative imports/exports/require, local Markdown links, configured filename references and static reachability from `backend/server.js` and `web/src/main.jsx`.

The scanner is deliberately not a complete language parser. Computed dynamic imports, reflection, generated paths, runtime values and bundler conventions need manual review. A file with no static importer is not automatically unused. Review the full EMS-0017 hosted scanner output before approving any rename or deletion.

**First naming candidate:** `backend/backend_routes_example.js` → `backend/backend_routes_incidents.js`. The existing file is a real incident/call/assignment/mutual-aid router mounted by `backend/server.js`, not a sample. The rename is not included in EMS-0017.

**Next step:** after EMS-0017 candidate preflight, inspect the scanner output and make an evidence-backed reference matrix; then prepare the first actual source rename with every active reference updated atomically.

## 7. Reproducible checks

From repository root:

```bash
node scripts/check-project-map.mjs
node scripts/check-repository-references.mjs
```

Backend tests (CI uses Node.js 26 and PostgreSQL 16 + PostGIS; use only a fresh disposable test database):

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

EMS-0017 local validation covers scanner fixture tests, archive/manifest/hash integrity, project-map structure and synthetic map/reference fixtures. The complete backend/PostGIS tests, real repository scanner, web tests and production build must be confirmed by hosted candidate preflight; do not claim they passed before observing Actions.

## 8. EMS-0017 delivery scope

**Updated:** `HANDOFF.md`, `README.md`, `AGENTS.md`, `PROJECT_MAP.md`, `project-map.json`, `docs/README.md`, `docs/architecture/SOURCE_INVENTORY.md`, `docs/roadmap/ROADMAP.md`, `version.json`, and `web/src/__tests__/ems_version.test.jsx`.

**Created:** `scripts/check-repository-references.mjs`, `scripts/repository-audit.config.json`, `backend/tests/repository-reference-audit.test.js`, and `docs/architecture/REFERENCE_AUDIT.md`.

<details>
<summary>Concurrent HANDOFF edits retained — EMS-0017 (overlap 1)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
1. Upload EMS-0016 normally and inspect candidate preflight, permanent receipt and post-publication CI.
2. Verify Vercel deployment and live `/api/version`; production status remains unverified until then.
3. Complete the repository-wide reverse-reference scan (static/dynamic imports, runtime strings, tests, scripts, package scripts, workflow references, SQL comments and Markdown links).
4. Only then finalize keep/rename/merge/remove decisions and prepare the first source-path rename package.

&lt;!-- EMS-HANDOFF-RECONCILIATION:START --&gt;
### HANDOFF merge reconciliation (automatically maintained)

Release **EMS-0016** merged cleanly with the current `main` handoff. The updater strips and regenerates the machine metadata marker separately from human text.
&lt;!-- EMS-HANDOFF-RECONCILIATION:END --&gt;

INCOMING RELEASE VERSION EMS-0017 (preserved)
No `.github/workflows/` files, backend/frontend runtime implementation, SQL/DDL, migrations, source renames or deletions are included.

COMMON BASE VERSION (for comparison)
1. Upload EMS-0016 normally and inspect candidate preflight, permanent receipt and post-publication CI.
2. Verify Vercel deployment and live `/api/version`; production status remains unverified until then.
3. Complete the repository-wide reverse-reference scan (static/dynamic imports, runtime strings, tests, scripts, package scripts, workflow references, SQL comments and Markdown links).
4. Only then finalize keep/rename/merge/remove decisions and prepare the first source-path rename package.
</pre>
</details>

<!-- EMS-HANDOFF-RECONCILIATION:START -->
### HANDOFF merge reconciliation (automatically maintained)

The updater preserved 1 overlapping edit block(s) for **EMS-0017**. Each collapsible block retains the current `main` wording, the incoming release wording, and the common base where available. Nothing was silently discarded. Review these blocks when next editing the affected section; do not remove either version without reconciling it.
<!-- EMS-HANDOFF-RECONCILIATION:END -->
