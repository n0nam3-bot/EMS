<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0020","release_sequence":20,"revision":20} -->
# EMS Handoff — Current Project State

<details>
<summary>Concurrent HANDOFF edits retained — EMS-0020 (overlap 1)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
&gt; Start here in every new development chat. This is the current operational snapshot, not a historical changelog. Use the linked manuals for detailed procedures. The exact prior HANDOFF is preserved at `releases/EMS-0019/HANDOFF-BEFORE-CLEANUP.md`.

INCOMING RELEASE VERSION EMS-0020 (preserved)
&gt; Start here for every new development session. This is the current operational snapshot; detailed architecture and operating guides are linked below. The EMS-0020 package embeds the exact revision-19 HANDOFF base and applies a Git three-way merge.

COMMON BASE VERSION (for comparison)
&gt; Start here in every new development chat. This is the current operational snapshot, not a historical changelog. Use the linked manuals for detailed procedures. The exact prior HANDOFF is preserved at `releases/EMS-0019/HANDOFF-BEFORE-CLEANUP.md`.
</pre>
</details>
## 1. Project and release state

| Item | Verified record |
|---|---|
| Repository | [n0nam3-bot/EMS](https://github.com/n0nam3-bot/EMS), branch `main` |
| Application | [ems-delta-indol.vercel.app](https://ems-delta-indol.vercel.app/) |
| Source baseline | `5893e56c6252858468edd328e5db91b4357a51fd` — EMS-0019 validated apply commit |
| Application baseline | EMS-0019 · sequence 19 · backend build marker 20 |
| HANDOFF baseline | Revision 19; base SHA-256 `93bfb3e7ebdc6a0ad38cde0843cd16997795273a9b9c4a3360465dce01eee940` |
| Release target | EMS-0020 · sequence 20 · backend build marker remains 20 |
| HANDOFF target | Revision 20 |
| Database | No DDL; `requires_database=false` |
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0020 (overlap 2)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
The source baseline was independently resolved from the cache-busted GitHub `commit/main.patch`; do not use an unqualified cached branch page. The assistant-side clone transport was unavailable, so the audit used the immutable commit patch and SHA-pinned raw files.

INCOMING RELEASE VERSION EMS-0020 (preserved)
The baseline was resolved from the cache-busted GitHub `commit/main.patch` and SHA-pinned raw files. A local Git clone was unavailable in the assistant environment; do not ask the owner for a local checkout or full repository ZIP. Reconfirm exact `main` HEAD and all package base hashes before preparing any later release.

COMMON BASE VERSION (for comparison)
The source baseline was independently resolved from the cache-busted GitHub `commit/main.patch`; do not use an unqualified cached branch page. The assistant-side clone transport was unavailable, so the audit used the immutable commit patch and SHA-pinned raw files.
</pre>
</details>
## 2. Verified release and CI evidence
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0020 (overlap 3)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
- **[verified/source]** Root `version.json` and `.ems-project.json` identify EMS-0018 / sequence 18 / HANDOFF revision 18.
- **[verified/receipt]** `releases/EMS-0018/deployment-receipt.json` records successful EMS-0018 candidate preflight and source publication.
- **[verified/CI]** EMS CI #79 (run `48228831335`) passed on the exact EMS-0018 apply commit `5cc0a82e2832fe3ee06fea71c79c9caaccc9cc5b`, including PostgreSQL 16/PostGIS backend tests and web tests/production build.
- **[not verified]** Vercel production deployment and the live `/api/version` response after EMS-0018 were not independently confirmed. Do not claim production is running EMS-0018 or EMS-0019 until the deployment workflow and live endpoint are checked.

INCOMING RELEASE VERSION EMS-0020 (preserved)
- **[verified/source]** `version.json` and `.ems-project.json` identify EMS-0019 / sequence 19 / HANDOFF revision 19 / backend build marker 20.
- **[verified/receipt]** `releases/EMS-0019/deployment-receipt.json` records successful candidate preflight and source publication.
- **[verified/CI]** EMS CI #80 (run `48231858641`) passed on the exact EMS-0019 apply commit `5893e56c6252858468edd328e5db91b4357a51fd`, including PostgreSQL 16/PostGIS backend tests and web tests/production build.
- **[not verified]** Vercel production deployment and the live `/api/version` response were not independently confirmed. Source publication and CI do not prove which version is serving production.
- EMS-0020 is a candidate package only until the Protocol v3 updater reports candidate preflight and publication success, followed by the separate EMS CI run.

COMMON BASE VERSION (for comparison)
- **[verified/source]** Root `version.json` and `.ems-project.json` identify EMS-0018 / sequence 18 / HANDOFF revision 18.
- **[verified/receipt]** `releases/EMS-0018/deployment-receipt.json` records successful EMS-0018 candidate preflight and source publication.
- **[verified/CI]** EMS CI #79 (run `48228831335`) passed on the exact EMS-0018 apply commit `5cc0a82e2832fe3ee06fea71c79c9caaccc9cc5b`, including PostgreSQL 16/PostGIS backend tests and web tests/production build.
- **[not verified]** Vercel production deployment and the live `/api/version` response after EMS-0018 were not independently confirmed. Do not claim production is running EMS-0018 or EMS-0019 until the deployment workflow and live endpoint are checked.
</pre>
</details>
## 3. Architecture and safety boundaries
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0020 (overlap 4)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
- There is one live application source tree on `main`. `releases/EMS-####/` contains manifests, receipts and narrowly justified backups, not duplicate runnable applications.
- Root `version.json` is the sole app-version authority. `.ems-project.json` is the Protocol v3 release/HANDOFF registry.

INCOMING RELEASE VERSION EMS-0020 (preserved)
- There is one live application source tree on `main`. `releases/EMS-####/` contains release manifests, receipts and justified backups, not duplicate runnable applications.
- Root `version.json` is the sole application-version authority. `.ems-project.json` is the Protocol v3 release/HANDOFF registry; use `project_registry.mode=merge_current`.

COMMON BASE VERSION (for comparison)
- There is one live application source tree on `main`. `releases/EMS-####/` contains manifests, receipts and narrowly justified backups, not duplicate runnable applications.
- Root `version.json` is the sole app-version authority. `.ems-project.json` is the Protocol v3 release/HANDOFF registry.
</pre>
</details>
- PostgreSQL is authoritative for agency data. Preserve RLS, tenant isolation, restricted runtime role, server-side identity and append-only audit evidence.
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0020 (overlap 5)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
- Patient/staff real-data use is not approved. Use invented data only; do not claim regulatory or production readiness without independent evidence and owner approval.
- Routine releases declare no DDL. Any database migration requires explicit manifest declaration, review, disposable upgrade testing and separate owner approval.
- Do not change dispatch permissions or clinical access boundaries without explicit owner approval.

## 4. Source entrypoints and known naming issue

INCOMING RELEASE VERSION EMS-0020 (preserved)
- Patient/staff real-data use is not approved. Use invented/demo data only; do not claim regulatory or production readiness without independent evidence and owner approval.
- Routine releases declare no DDL. Database migrations require explicit manifest declaration, review, disposable upgrade testing and separate owner approval.
- Do not change dispatch permissions, clinical access boundaries, tenant isolation or authentication behavior without explicit owner approval.

## 4. Source entrypoints and known wiring

COMMON BASE VERSION (for comparison)
- Patient/staff real-data use is not approved. Use invented data only; do not claim regulatory or production readiness without independent evidence and owner approval.
- Routine releases declare no DDL. Any database migration requires explicit manifest declaration, review, disposable upgrade testing and separate owner approval.
- Do not change dispatch permissions or clinical access boundaries without explicit owner approval.
## 4. Source entrypoints and known naming issue
</pre>
</details>
- Backend composition root: `backend/server.js`; it imports and mounts the API route modules.
- Browser entrypoint: `web/src/main.jsx`; it imports the application shell, active reliability components and active stylesheets.
- `backend/backend_routes_example.js` is the real incident/call/assignment/mutual-aid router. Its filename is misleading, but it is active and must not be deleted or renamed until the target architecture and all references are verified.
- `web/src/EMSChromeEnhancements.jsx`, `web/src/DispatchReliability.jsx`, `web/src/dispatch_reliability.js` and `web/src/appearance_light_fixes.css` are wired from the browser bootstrap. Do not treat them as unused.
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0020 (overlap 6)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
- Human navigation: [`PROJECT_MAP.md`](PROJECT_MAP.md). Machine path map: [`project-map.json`](project-map.json). Detailed static wiring: [`SOURCE_INVENTORY.md`](docs/architecture/SOURCE_INVENTORY.md).

INCOMING RELEASE VERSION EMS-0020 (preserved)
- Human navigation: [`PROJECT_MAP.md`](PROJECT_MAP.md). Machine path map: [`project-map.json`](project-map.json). Historical static wiring snapshot: [`SOURCE_INVENTORY.md`](docs/architecture/SOURCE_INVENTORY.md).

COMMON BASE VERSION (for comparison)
- Human navigation: [`PROJECT_MAP.md`](PROJECT_MAP.md). Machine path map: [`project-map.json`](project-map.json). Detailed static wiring: [`SOURCE_INVENTORY.md`](docs/architecture/SOURCE_INVENTORY.md).
</pre>
</details>
## 5. Repository revamp state
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0020 (overlap 7)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
- **Phase 1 — Documentation foundation:** delivered in EMS-0015; the previous HANDOFF was preserved.
- **Phase 2 — Source inventory/reference tooling:** inventory delivered in EMS-0016; read-only scanner in EMS-0017; candidate reference reporting in EMS-0018. EMS-0019 makes the complete report a repository file at [`docs/architecture/audits/EMS-0019-reference-audit.md`](docs/architecture/audits/EMS-0019-reference-audit.md), in addition to the GitHub Actions job summary.
- **No source rename or deletion has yet been authorized by the static scanner.** Static reachability is manual-review evidence only. Computed imports, runtime registration, generated files, test discovery and browser behaviour must be checked separately.
- The next rename candidate is `backend/backend_routes_example.js` → `backend/backend_routes_incidents.js`, only after reviewing the persisted EMS-0019 report and tracing every static, dynamic, test, workflow, map and documentation reference.

## 6. EMS-0019 change and generated audit report

EMS-0019 updates the repository reference-audit integration test so that, when `GITHUB_STEP_SUMMARY` is available during candidate preflight, it writes the same complete report to both the job summary and `docs/architecture/audits/EMS-0019-reference-audit.md`. The update workflow stages manifest-listed paths after backend tests, web tests and the production build pass, so the generated report is published only with a successful candidate. It does not change runtime dispatch behaviour, route authorization, database schemas or permissions.

The report must be reviewed after EMS-0019 publication before any rename/removal release is prepared.

INCOMING RELEASE VERSION EMS-0020 (preserved)
- **Phase 1 — Documentation foundation:** delivered in EMS-0015.
- **Phase 2 — Inventory and reference tooling:** inventory delivered in EMS-0016; static scanner in EMS-0017; candidate report visibility in EMS-0018/0019. EMS-0019&#x27;s persisted report is a historical snapshot rooted only at production entrypoints.
- The EMS-0019 report recorded 137 files, 83 source modules, 168 resolved static relative imports, zero unresolved relative imports, 57 runtime-reachable modules, 105 Markdown links and zero unresolved local links. It listed `backend/api-client.js` and `backend/migrate.js` as production-only static reachability candidates; that classification did not account for test and operational roots.
- Manual review confirms `backend/api-client.js` is imported by backend integration tests. `backend/migrate.js` is invoked by `backend/package.json`&#x27;s `migrate` script and is also imported by backend integration tests. Both must be retained.
- **EMS-0020 scope:** expand the read-only graph into production-runtime, operations and tests; discover simple direct `node &lt;file&gt;` package-script entrypoints; explicitly configure release-workflow operational scripts; include CSS/SCSS `@import` dependencies; publish a versioned expanded report. No application runtime behavior, database, permission, or source-file path is changed.
- The next architecture phase begins only after the EMS-0020 report is reviewed. Publish the target directory/module blueprint before any source move. Migrate one cohesive domain at a time; do not bundle unrelated renames or deletions.

## 6. Audit interpretation and known technical debt

- Read [`REFERENCE_AUDIT.md`](docs/architecture/REFERENCE_AUDIT.md) and [`ENTRYPOINT_AUDIT_MODEL.md`](docs/architecture/ENTRYPOINT_AUDIT_MODEL.md) before interpreting audit output.
- The EMS-0020 durable report is [`audits/EMS-0020-reference-audit.md`](docs/architecture/audits/EMS-0020-reference-audit.md). It is generated during hosted backend tests and published only after all candidate test/build gates pass.
- “Outside production runtime” does not mean unused; operational and test modules are expected there. “Not statically reachable from any configured group” is a manual-review candidate only, never a deletion recommendation.
- The scanner does not interpret arbitrary shell scripts, computed imports, reflection, runtime registration, generated paths, every bundler convention or arbitrary CSS asset URLs. Workflow scripts not directly represented by the config must be manually checked.
- `backend/README.md` still contains a stale backend health-build marker (14); root `version.json` and the application version use build marker 20. Fix it in a separate documentation-only release.

COMMON BASE VERSION (for comparison)
- **Phase 1 — Documentation foundation:** delivered in EMS-0015; the previous HANDOFF was preserved.
- **Phase 2 — Source inventory/reference tooling:** inventory delivered in EMS-0016; read-only scanner in EMS-0017; candidate reference reporting in EMS-0018. EMS-0019 makes the complete report a repository file at [`docs/architecture/audits/EMS-0019-reference-audit.md`](docs/architecture/audits/EMS-0019-reference-audit.md), in addition to the GitHub Actions job summary.
- **No source rename or deletion has yet been authorized by the static scanner.** Static reachability is manual-review evidence only. Computed imports, runtime registration, generated files, test discovery and browser behaviour must be checked separately.
- The next rename candidate is `backend/backend_routes_example.js` → `backend/backend_routes_incidents.js`, only after reviewing the persisted EMS-0019 report and tracing every static, dynamic, test, workflow, map and documentation reference.
## 6. EMS-0019 change and generated audit report
EMS-0019 updates the repository reference-audit integration test so that, when `GITHUB_STEP_SUMMARY` is available during candidate preflight, it writes the same complete report to both the job summary and `docs/architecture/audits/EMS-0019-reference-audit.md`. The update workflow stages manifest-listed paths after backend tests, web tests and the production build pass, so the generated report is published only with a successful candidate.
It does not change runtime dispatch behaviour, route authorization, database schemas or permissions.
The report must be reviewed after EMS-0019 publication before any rename/removal release is prepared.
</pre>
</details>
## 7. Reproducible checks

From repository root:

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

<details>
<summary>Concurrent HANDOFF edits retained — EMS-0020 (overlap 8)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
For every delivery, state which commands were actually run and which remain pending. Hosted candidate tests and post-publication CI are separate evidence; Vercel deployment is a further separate check.

INCOMING RELEASE VERSION EMS-0020 (preserved)
For every delivery, state which commands were actually run and which remain pending. In this assistant preparation, the scanner syntax check and isolated fixture test are local checks; full backend/PostGIS tests, web tests/build, hosted candidate preflight and post-publication CI remain pending until the ZIP is uploaded. Vercel deployment and the live `/api/version` response are separate checks.

COMMON BASE VERSION (for comparison)
For every delivery, state which commands were actually run and which remain pending. Hosted candidate tests and post-publication CI are separate evidence; Vercel deployment is a further separate check.
</pre>
</details>
## 8. Mobile owner release procedure
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0020 (overlap 9)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
The owner uses the GitHub web interface on a mobile device. For an ordinary release, provide one validated ZIP named `EMS-####-&lt;lowercase-title-slug&gt;.zip`. The owner uploads that ZIP directly into `uploads/` and commits to `main`. Do not ask the owner to extract it, move individual files, use local Git, or upload a full repository ZIP. Exactly one pending archive is allowed. Normal upload commits trigger Protocol v3 automatically; do not instruct the owner to click Run workflow.

Protected `.github/workflows/` changes are separate and must be minimized with exact mobile-friendly instructions. Never weaken source-hash, base-commit ancestry, registry merge, HANDOFF backup or database approval guards to force a release.

INCOMING RELEASE VERSION EMS-0020 (preserved)
For an ordinary release, provide one validated ZIP named `EMS-####-&lt;lowercase-title-slug&gt;.zip`. The owner uploads that ZIP directly into `uploads/` through the GitHub web interface on a phone and commits to `main`. Do not ask the owner to extract it, move individual files, use local Git, or upload a full repository ZIP. Exactly one pending archive is allowed. Normal upload commits trigger Protocol v3 automatically; do not instruct the owner to click Run workflow.

Protected `.github/workflows/` changes are separate and must be minimized with exact mobile-friendly instructions. Never weaken source-hash, base-commit ancestry, registry merge, HANDOFF base verification or database approval guards to force a release.

COMMON BASE VERSION (for comparison)
The owner uses the GitHub web interface on a mobile device. For an ordinary release, provide one validated ZIP named `EMS-####-&lt;lowercase-title-slug&gt;.zip`. The owner uploads that ZIP directly into `uploads/` and commits to `main`. Do not ask the owner to extract it, move individual files, use local Git, or upload a full repository ZIP. Exactly one pending archive is allowed. Normal upload commits trigger Protocol v3 automatically; do not instruct the owner to click Run workflow.
Protected `.github/workflows/` changes are separate and must be minimized with exact mobile-friendly instructions. Never weaken source-hash, base-commit ancestry, registry merge, HANDOFF backup or database approval guards to force a release.
</pre>
</details>
## 9. Next action

After EMS-0020 candidate preflight and post-publication CI pass, inspect the committed `EMS-0020-reference-audit.md`. Reconcile unmatched patterns and manual-review candidates against package scripts, workflow commands, runtime registration, Vite configuration and browser behavior. Then finalize the target architecture and module ownership map before moving any source. The active incident router is a naming candidate, not an automatic EMS-0021 rename.

<!-- EMS-HANDOFF-RECONCILIATION:START -->
### HANDOFF merge reconciliation (automatically maintained)

The updater preserved 9 overlapping edit block(s) for **EMS-0020**. Each collapsible block retains the current `main` wording, the incoming release wording, and the common base where available. Nothing was silently discarded. Review these blocks when next editing the affected section; do not remove either version without reconciling it.
<!-- EMS-HANDOFF-RECONCILIATION:END -->

**End of handoff.**
