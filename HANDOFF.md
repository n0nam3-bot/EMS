<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0019","release_sequence":19,"revision":19} -->
# EMS Handoff — Current Project State

> Start here in every new development chat. This is the current operational snapshot, not a historical changelog. Use the linked manuals for detailed procedures. The exact prior HANDOFF is preserved at `releases/EMS-0019/HANDOFF-BEFORE-CLEANUP.md`.

## 1. Project and release state

| Item | Verified record |
|---|---|
| Repository | [n0nam3-bot/EMS](https://github.com/n0nam3-bot/EMS), branch `main` |
| Live application | [ems-delta-indol.vercel.app](https://ems-delta-indol.vercel.app/) |
| Source baseline | `5cc0a82e2832fe3ee06fea71c79c9caaccc9cc5b` — EMS-0018 apply commit |
| Application baseline | EMS-0018 · sequence 18 · backend build marker 20 |
| HANDOFF baseline | Revision 18; current-main file SHA-256 `e2050d71457525a23884bb68e41ebb2d9871a48de61d2195a2e1d35287c8cb3d` |
| Release target | EMS-0019 · sequence 19 · backend build marker remains 20 |
| HANDOFF target | Revision 19 |
| Database | No DDL; `requires_database=false` |

The source baseline was independently resolved from the cache-busted GitHub `commit/main.patch`; do not use an unqualified cached branch page. The assistant-side clone transport was unavailable, so the audit used the immutable commit patch and SHA-pinned raw files.

## 2. Verified release and CI evidence

- **[verified/source]** Root `version.json` and `.ems-project.json` identify EMS-0018 / sequence 18 / HANDOFF revision 18.
- **[verified/receipt]** `releases/EMS-0018/deployment-receipt.json` records successful EMS-0018 candidate preflight and source publication.
- **[verified/CI]** EMS CI #79 (run `48228831335`) passed on the exact EMS-0018 apply commit `5cc0a82e2832fe3ee06fea71c79c9caaccc9cc5b`, including PostgreSQL 16/PostGIS backend tests and web tests/production build.
- **[not verified]** Vercel production deployment and the live `/api/version` response after EMS-0018 were not independently confirmed. Do not claim production is running EMS-0018 or EMS-0019 until the deployment workflow and live endpoint are checked.

## 3. Architecture and safety boundaries

- There is one live application source tree on `main`. `releases/EMS-####/` contains manifests, receipts and narrowly justified backups, not duplicate runnable applications.
- Root `version.json` is the sole app-version authority. `.ems-project.json` is the Protocol v3 release/HANDOFF registry.
- PostgreSQL is authoritative for agency data. Preserve RLS, tenant isolation, restricted runtime role, server-side identity and append-only audit evidence.
- Patient/staff real-data use is not approved. Use invented data only; do not claim regulatory or production readiness without independent evidence and owner approval.
- Routine releases declare no DDL. Any database migration requires explicit manifest declaration, review, disposable upgrade testing and separate owner approval.
- Do not change dispatch permissions or clinical access boundaries without explicit owner approval.

## 4. Source entrypoints and known naming issue

- Backend composition root: `backend/server.js`; it imports and mounts the API route modules.
- Browser entrypoint: `web/src/main.jsx`; it imports `App.jsx`, active shell enhancements, reliability components and active stylesheets.
- `backend/backend_routes_example.js` is the real incident/call/assignment/mutual-aid router. Its filename is misleading, but it is active and must not be deleted.
- `web/src/EMSChromeEnhancements.jsx`, `web/src/DispatchReliability.jsx`, `web/src/dispatch_reliability.js` and `web/src/appearance_light_fixes.css` are wired from the browser bootstrap. Do not treat them as unused.
- Human navigation: [`PROJECT_MAP.md`](PROJECT_MAP.md). Machine path map: [`project-map.json`](project-map.json). Detailed static wiring: [`SOURCE_INVENTORY.md`](docs/architecture/SOURCE_INVENTORY.md).

## 5. Repository revamp state

- **Phase 1 — Documentation foundation:** delivered in EMS-0015; the previous HANDOFF was preserved.
- **Phase 2 — Source inventory/reference tooling:** inventory delivered in EMS-0016; read-only scanner in EMS-0017; candidate reference reporting in EMS-0018. EMS-0019 makes the complete report a repository file at [`docs/architecture/audits/EMS-0019-reference-audit.md`](docs/architecture/audits/EMS-0019-reference-audit.md), in addition to the GitHub Actions job summary.
- **No source rename or deletion has yet been authorized by the static scanner.** Static reachability is manual-review evidence only. Computed imports, runtime registration, generated files, test discovery and browser behaviour must be checked separately.
- The next rename candidate is `backend/backend_routes_example.js` → `backend/backend_routes_incidents.js`, only after reviewing the persisted EMS-0019 report and tracing every static, dynamic, test, workflow, map and documentation reference.

## 6. EMS-0019 change and generated audit report

EMS-0019 updates the repository reference-audit integration test so that, when `GITHUB_STEP_SUMMARY` is available during candidate preflight, it writes the same complete report to both the job summary and `docs/architecture/audits/EMS-0019-reference-audit.md`. The update workflow stages manifest-listed paths after backend tests, web tests and the production build pass, so the generated report is published only with a successful candidate. It does not change runtime dispatch behaviour, route authorization, database schemas or permissions.

The report must be reviewed after EMS-0019 publication before any rename/removal release is prepared.

## 7. Reproducible checks

Run from repository root where applicable:

```bash
node scripts/check-project-map.mjs
node scripts/check-repository-references.mjs
```

Backend tests require a dedicated disposable PostgreSQL 16/PostGIS database; never use production or a database containing valuable data:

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

For every delivery, state which commands were actually run and which remain pending. Hosted candidate tests and post-publication CI are separate evidence; Vercel deployment is a further separate check.

## 8. Mobile owner release procedure

The owner uses the GitHub web interface on a mobile device. For an ordinary release, provide one validated ZIP named `EMS-####-<lowercase-title-slug>.zip`. The owner uploads that ZIP directly into `uploads/` and commits to `main`. Do not ask the owner to extract it, move individual files, use local Git, or upload a full repository ZIP. Exactly one pending archive is allowed. Normal upload commits trigger Protocol v3 automatically; do not instruct the owner to click Run workflow.

Protected `.github/workflows/` changes are separate and must be minimized with exact mobile-friendly instructions. Never weaken source-hash, base-commit ancestry, registry merge, HANDOFF backup or database approval guards to force a release.

## 9. Next action

After EMS-0019 candidate preflight and post-publication CI pass, inspect the committed reference report at `docs/architecture/audits/EMS-0019-reference-audit.md`. Manually verify every dynamic/runtime reference for the incident router and all other candidates. Then prepare a narrowly scoped EMS-0020 rename only if every reference can be updated atomically and regression tests cover the same route behaviour. No broad source-folder move or deletion sweep.

**End of handoff.**
