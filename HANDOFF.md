<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0016","release_sequence":16,"revision":16} -->
# EMS Handoff — Current Project State

> Read this current-state snapshot first, then use the linked manuals for details. The pre-cleanup HANDOFF is preserved at `releases/EMS-0015/HANDOFF-BEFORE-CLEANUP.md`; it is historical evidence, not a second set of current instructions.

## 1. Project identity and current source

| Item | Verified record |
|---|---|
| Repository | <https://github.com/n0nam3-bot/EMS> — public, branch `main` |
| Live development URL | <https://ems-delta-indol.vercel.app/> |
| Source baseline for this package | `0c3422690694fa63fc9f569c2ef032187aa14f7e` — EMS-0015 apply commit; resolved from GitHub's `main.patch` fallback. |
| Application at source baseline | EMS-0015 · sequence 15 · backend build marker 20. |
| HANDOFF at source baseline | Revision 15; SHA-256 `7da46ccc1186c50f135f3b0c66f52c4dae1ec1e9062fc2ca3a9ed07757709123`. |
| Release target | EMS-0016 · sequence 16 · backend build marker remains 20. |
| HANDOFF target | Revision 16. |
| Database migration | None; no DDL is declared. |

### Source retrieval evidence

The exact 40-character source SHA was resolved from the cache-busted GitHub `main.patch` response (`From 0c3422690694fa63fc9f569c2ef032187aa14f7e`). Git transport/clone was not available in the audit environment, so the immutable commit patch and pinned raw files were used instead. Do not treat a failed Git transport attempt as successful, and do not ask the owner for a repository ZIP.

The installed updater derives ordinary target-file hashes from this manifest `base_commit` and verifies ancestry. Rebuild if any target changes before upload; never weaken source-integrity checks.

## 2. Release and verification state

- **[verified/source]** EMS-0015 is the root `version.json` version and sequence at the verified source baseline.
- **[verified/receipt]** `releases/EMS-0015/deployment-receipt.json` records candidate backend/PostgreSQL 16/PostGIS tests, web tests and production build passed; no database migration was required.
- **[verified/post-publication CI]** [EMS CI #74](https://github.com/n0nam3-bot/EMS/actions/runs/48217533528) completed successfully on the exact EMS-0015 apply commit `0c3422690694fa63fc9f569c2ef032187aa14f7e`. The workflow summary lists backend PostgreSQL 16 + PostGIS tests and web tests/production build.
- **[unverified]** Vercel production deployment and live `GET /api/version` have not been independently confirmed in this audit. Source publication and CI are not proof of production deployment.
- **[owner]** The owner reported EMS-0015 was added/published; the GitHub apply commit and CI #74 independently corroborate source publication and CI.
- **[package-prepared]** EMS-0016 contains repository inventory/navigation updates and advances the shared application version to sequence 16 as required by the installed release registry. Candidate tests/publication are still pending.

## 3. What EMS is

EMS is a shared multi-tenant dispatch and operations platform for ground ambulance agencies. Current browser destinations are Dispatch, OPS, Schedule, Field Unit, ePCR, QA/QI, Reports, Audit Trail, Compliance, Team and Platform. Their presence does not mean every workflow is complete, owner-accepted or ready for real operations. See [`docs/product/PRODUCT_OVERVIEW.md`](docs/product/PRODUCT_OVERVIEW.md) and [`docs/roadmap/ROADMAP.md`](docs/roadmap/ROADMAP.md).

## 4. Documentation and source navigation

- [`README.md`](README.md) — short introduction and entry links.
- [`AGENTS.md`](AGENTS.md) — permanent AI engineering, safety and release rules.
- [`PROJECT_MAP.md`](PROJECT_MAP.md) — human source navigation.
- [`project-map.json`](project-map.json) — machine-checked paths/features.
- [`docs/README.md`](docs/README.md) — documentation catalogue by reader/task.
- [`docs/architecture/SOURCE_INVENTORY.md`](docs/architecture/SOURCE_INVENTORY.md) — verified browser/backend entrypoint wiring and naming/refactor candidates.
- [`DEPLOYMENT.md`](DEPLOYMENT.md) — technical deployment/CI/database reference.
- [`docs/operations/OWNER_GUIDE.md`](docs/operations/OWNER_GUIDE.md) — phone-friendly upload instructions.

The source inventory is an entrypoint/ownership audit. It does not claim a complete repository-wide reverse-reference scan and it authorizes no rename or deletion.

## 5. Architecture and safety invariants

- One active application source tree on `main`; no parallel runnable release copies.
- Root `version.json` is the sole app-version authority. `backend/backend_version.js` imports/validates it; `/api/version` supplies the shared version to the UI and Release Manager.
- `.ems-project.json` is the Protocol v3 project/release/HANDOFF registry. Use `merge_current`; preserve its history.
- Backend route modules are mounted by `backend/server.js`; the route order and middleware are load-bearing. See the source inventory before changing route wiring.
- Browser startup is `web/index.html` → `web/src/main.jsx` → `App.jsx` and the shell/reliability helpers. Role-filtered navigation is not an authorization boundary.
- PostgreSQL is operational/clinical truth. Preserve restricted runtime roles, RLS and server-side tenant context.
- Preserve authentication/MFA, current authorization boundaries, audit integrity, immutable incident history and mutual-aid privacy. Permission changes remain deferred.
- New tenant-owned tables require RLS, least-privilege grants/revokes, idempotent upgrades and restricted-role integration tests.
- Routine packages declare no DDL. Any DDL requires explicit manifest declaration and separate owner approval.
- Real patient/staff data is not approved; use invented/demo data only.
- Preserve the Release Manager, GitHub App integration and protected deployment workflow.

Durable constraints are in [`docs/architecture/INVARIANTS.md`](docs/architecture/INVARIANTS.md) and [`AGENTS.md`](AGENTS.md).

## 6. Repository revamp status

**Phase 1 — Documentation foundation:** published in EMS-0015. The former long HANDOFF is preserved byte-for-byte in the EMS-0015 release backup. Post-publication EMS CI #74 passed.

**Phase 2 — Source inventory and naming:** this EMS-0016 package documents the backend's 16 mounted route modules, browser bootstrap, 11 consoles, active shell/reliability helpers, shared services and naming candidates; it expands both project maps. It does not rename or delete source files.

### Key findings

- `backend/backend_routes_example.js` is a real incident/call/assignment/mutual-aid router. It is a rename candidate (`backend_routes_incidents.js`) only after complete reverse-reference proof.
- `web/src/EMSChromeEnhancements.jsx`, `DispatchReliability.jsx`, `dispatch_reliability.js` and `appearance_light_fixes.css` are active via `main.jsx`; they are not orphan files.
- `App.jsx` maps the 11 current console destinations. Role menu filtering does not replace API authorization.
- The old project map omitted directly imported route modules, shared services, browser entrypoint files and several consoles; EMS-0016 expands the map.
- `scripts/check-project-map.mjs` checks schema, normalized paths, duplicates per scope and file existence. It does not scan imports, Markdown links or orphans.
- `backend/README.md` says the public health build marker is 14, while `backend/server.js` currently returns build 20 and root `version.json` declares backend build 20. Correct that stale sentence during the next complete backend README review; do not use it as a version source.
- No source file is confirmed orphaned or safe to delete. Full reverse-reference search, dynamic import/package script/workflow string scan and complete browser inspection remain outstanding.

**Phase 3 — Module boundaries:** after complete reference scan; candidate work includes the misleading incident router filename, broad admin route responsibilities, shell enhancement boundaries and Light stylesheet consolidation. No refactor is approved by this inventory alone.

**Phase 4 — Repository guardrails:** add import/reference and Markdown-link checks only after their false-positive/negative behavior has fixtures.

**Phase 5 — Acceptance:** browser/phone, tenant/security, reliability and deployment evidence.

## 7. Owner workflow — phone-first

Normal development delivery is one validated ZIP directly in `uploads/`:

1. Download the exact ZIP from the assistant.
2. Open the repository and `uploads/`.
3. Ensure no other pending ZIP remains; inspect failed Actions before removing a failed archive.
4. Tap **Add file → Upload files**, choose the ZIP without renaming or extracting it, and commit to `main`.
5. The upload commit automatically triggers **Update and set up**. Check candidate result, permanent receipt and follow-up EMS CI.
6. Verify Vercel/Release Manager production deployment and live `/api/version` separately.

Do not ask the owner to run local Git, extract files, move individual files, use root `ems-update.zip`, install a plugin or manually run the normal release workflow. Workflow files remain protected companions outside routine ZIPs.

## 8. Reproducible verification commands

Run only in an environment matching CI. Backend tests can drop/recreate the test schema; use a fresh disposable PostgreSQL 16 + PostGIS database only.

```bash
# Repository root
node scripts/check-project-map.mjs

# Backend
cd backend
npm ci --no-audit --no-fund
TEST_DATABASE_URL="postgres://<test-owner>:<test-password>@127.0.0.1:5432/<empty-disposable-db>" npm test

# Web
cd web
npm ci --no-audit --no-fund
npm test
npm run build
```

CI uses Node.js 26. Do not claim tests were run unless the output was observed. This package's local checks cover archive/manifest/hash/map/link consistency; full backend/web suites and production build remain for hosted candidate preflight.

## 9. EMS-0016 delivery scope

**Updated:** `HANDOFF.md`, `README.md`, `AGENTS.md`, `PROJECT_MAP.md`, `project-map.json`, `docs/README.md`, `docs/roadmap/ROADMAP.md`, `version.json`, `web/src/__tests__/ems_version.test.jsx`, and the `.ems-project.json` merge-current signal.

**Created:** `docs/architecture/SOURCE_INVENTORY.md`.

No backend implementation, frontend runtime component, workflow file, SQL/DDL, migration or source rename/deletion is included. `backend/README.md` has a stale build marker identified for a subsequent complete-file correction.

## 10. Next actions

1. Upload EMS-0016 normally and inspect candidate preflight, permanent receipt and post-publication CI.
2. Verify Vercel deployment and live `/api/version`; production status remains unverified until then.
3. Complete the repository-wide reverse-reference scan (static/dynamic imports, runtime strings, tests, scripts, package scripts, workflow references, SQL comments and Markdown links).
4. Only then finalize keep/rename/merge/remove decisions and prepare the first source-path rename package.

<!-- EMS-HANDOFF-RECONCILIATION:START -->
### HANDOFF merge reconciliation (automatically maintained)

Release **EMS-0016** merged cleanly with the current `main` handoff. The updater strips and regenerates the machine metadata marker separately from human text.
<!-- EMS-HANDOFF-RECONCILIATION:END -->
