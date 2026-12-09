<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0026","release_sequence":26,"revision":26} -->
# EMS Handoff — Current Project State

This is the concise operating snapshot. Follow [`AGENTS.md`](AGENTS.md), [`PROJECT_MAP.md`](PROJECT_MAP.md), [`docs/README.md`](docs/README.md), and the architecture invariants before changing source.

## 0.1 Verify public source and `main` HEAD

Resolve and record the full 40-character `main` commit before every task or release.

1. Prefer `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main` or an equivalent Git fetch.
2. If Git transport is unavailable, open a cache-busted `https://github.com/n0nam3-bot/EMS/commit/main.patch?cachebust=<unique-value>` and use its first `From <40-character-SHA>` line. Verify the subject, date and parent. Do not infer HEAD from a cached branch page or an upload commit.
3. Read the complete SHA-pinned `HANDOFF.md`, `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, `docs/architecture/SOURCE_INVENTORY.md`, `version.json`, `.ems-project.json`, latest deployment receipt, latest release audit and `.github/workflows/update-and-setup.yml`.
4. Reconcile the immutable commit, version, registry, receipt and post-publication CI. Candidate preflight, post-publication CI, Vercel deployment and live `/api/version` are separate evidence.
5. If evidence disagrees, stop and resolve it against immutable commit-pinned files. Never prepare from an ambiguous baseline.

## 1. Target operating state for EMS-0026 (verify after publication)

| Item | State to verify against the repository |
|---|---|
| Repository | [`n0nam3-bot/EMS`](https://github.com/n0nam3-bot/EMS), branch `main` |
| Source base before EMS-0026 | EMS-0025 apply commit `1db3832a162fae8f80326669e475488bfe0d5c6d` |
| Target application version | EMS-0026 · sequence 26 · backend build marker 20 (pending hosted apply) |
| Target HANDOFF | EMS-0026 · revision 26 |
| Previous release CI | EMS CI #88 passed on exact EMS-0025 apply commit `1db3832a162fae8f80326669e475488bfe0d5c6d` |
| EMS-0025 evidence | Corrected archive SHA `69662ddd0077bbacb465c9ac4c8a8a269f6f5311fdf41c36ffbfb4786c409a54`; receipt, generated audit and EMS CI #88 verified on exact apply commit. |
| EMS-0026 evidence | Verify `releases/EMS-0026/deployment-receipt.json`, generated `docs/architecture/audits/EMS-0026-reference-audit.md`, and post-publication CI against the exact apply commit after upload. Do not assume a pass. |
| Production/live version | Vercel deployment and live `/api/version` are not established by source publication or CI alone. |

EMS-0023 established `backend/routes/incidents.routes.js`; EMS-0024 established `backend/routes/fleet.routes.js`; EMS-0026 is intended to establish `backend/routes/schedule.routes.js` after its hosted apply succeeds. The previous flat paths remain small compatibility re-exports. EMS-0025 added disposable-PostgreSQL Schedule API coverage. Its first candidate attempt exposed a test-fixture identity error; the corrected candidate captures `crew_members.crew_member_id` with `INSERT ... RETURNING` while JWT subjects continue to use `users.user_id`. The corrected EMS-0025 candidate preflight and EMS CI #88 passed on its exact apply commit. EMS-0026 is the Schedule path-only migration; its candidate preflight, generated audit and post-publication CI must be verified after upload. The backend build marker remains 20.

## 2. Audit baseline and manual findings

The EMS-0020, EMS-0024 and EMS-0025 reports are immutable historical snapshots. `docs/architecture/audits/EMS-0026-reference-audit.md` is the reserved EMS-0026 report path and is only a placeholder in this package. Hosted candidate preflight generates the exact candidate-tree report there; it becomes published release evidence only if all candidate gates pass.

The scanner distinguishes production runtime, package/workflow operations and automated tests. It follows configured static JS/JSX imports, literal dynamic imports and `require`, CSS/SCSS `@import`, configured test roots, direct `node` package scripts and workflow entrypoints. It does not trace every computed/runtime reference, generated path, framework convention or browser behavior.

Preserve these manual findings:

- `backend/api-client.js` is imported by backend tests. `backend/migrate.js` is both an operational package-script entrypoint and a test dependency. Neither is unused.
- `backend/scripts/dev_token.js` is a local-only development/testing JWT utility. Retain it pending separate review; never run it in production or commit private keys.
- EMS-0026 target state: the canonical Schedule router will be `backend/routes/schedule.routes.js`, mounted by `backend/server.js` after facilities and before Fleet. The existing flat implementation remains active in the EMS-0025 baseline; the EMS-0026 candidate replaces that file with a one-line compatibility re-export.
- EMS-0025 adds `backend/tests/schedule-api.test.js` to the active `backend/tests/*.test.js` test root. Its corrected fixture keeps login `users.user_id` distinct from generated `crew_members.crew_member_id`; hosted candidate preflight and EMS CI #88 passed. The real HTTP/API tests require a disposable PostgreSQL 16 + PostGIS database and drop/recreate `public`; never point them at production, staging-with-data or another valuable database.
- EMS-0026 is the prepared Schedule path-only migration: it moves the implementation to `backend/routes/schedule.routes.js`, changes only its three relative imports and the `backend/server.js` import, and retains `backend/backend_routes_schedule.js` as a one-line compatibility re-export. The server mount order remains after facilities and before Fleet. This package is not published yet; verify preflight, generated report and post-publication CI after upload.
- The incident and Fleet legacy paths are compatibility re-exports, not duplicate route implementations. Keep each until a separate manual dynamic/runtime-reference decision and exact checksum-verified deletion release.

## 3. Architecture and safety invariants

- Maintain one active application tree. `backend/` and `web/` are application roots; `releases/` stores manifests, receipts, audit evidence and narrowly justified backups; `uploads/` is the single pending ZIP inbox.
- Keep `backend/server.js` and `web/src/main.jsx` as stable composition roots while modules are migrated behind them incrementally.
- PostgreSQL remains authoritative for agency data. Preserve restricted runtime roles, row-level security, server-derived tenant/user context, MFA/session controls, audit integrity, immutable incident history and mutual-aid privacy.
- Never trust client-supplied tenant or user IDs as authorization context. Frontend visibility is not authorization.
- Do not change dispatch permissions, clinical access, authentication or tenant isolation under unrelated structural work. Permission changes remain deferred.
- Routine structure, regression-test and documentation releases declare `requires_database:false`. DDL requires explicit manifest declaration, disposable upgrade testing and separate owner approval.
- Scheduling remains explicit user-triggered behavior. “Crew units as scheduled” is not a background job; preserve dry-run behavior, tenant-scoped reads/writes, crew field eligibility, explicit `can_drive` eligibility, shift overlap rejection and all-or-nothing occurrence creation.
- Realtime remains a metadata-only invalidation hint; authenticated REST/database reads and reconciliation remain authoritative.
- Use invented/demo data only. EMS is not approved for real patient or staff information.

## 4. Architecture and migration state

The intended destination structure and migration boundaries are in [`docs/architecture/TARGET_ARCHITECTURE.md`](docs/architecture/TARGET_ARCHITECTURE.md). In the EMS-0025 live baseline, `backend/routes/` contains canonical incident and Fleet routers; Schedule remains at `backend/backend_routes_schedule.js`. EMS-0026 proposes to add the canonical Schedule router while retaining its old path as a compatibility re-export.

- EMS-0021 published the clean HANDOFF and target architecture; EMS CI #82 passed on the exact apply commit.
- EMS-0022 added incident API regression coverage; candidate preflight and EMS CI #83 passed.
- EMS-0023 moved the incident implementation to `backend/routes/incidents.routes.js`; EMS CI #84 passed on exact apply commit `025bb848fbe19710df1484b1f3730025172b8ea1`.
- EMS-0024 moved Fleet to `backend/routes/fleet.routes.js`; its existing `manning.test.js` API suite and module-location checks passed in hosted CI #85 on exact apply commit `0bc31890718825d5465cdc2c5fb5f4996c0fd9ae`.
- EMS-0025 adds the Schedule API integration suite and regression review; its corrected fixture and hosted tests passed.
- The EMS-0026 candidate moves the Schedule implementation to `backend/routes/schedule.routes.js`, updates three relative imports and the server import, retains the old path as a one-line compatibility re-export, preserves the server mount position, and adds a module-identity/mount-order regression test. Verify its hosted candidate preflight, generated audit and exact post-publication CI after upload.

## 5. Known technical debt and deferred decisions

- Compatibility aliases for incidents and Fleet remain until manual dynamic/runtime-reference review and tests prove they can be removed safely. EMS-0026 introduces the Schedule alias as part of its candidate migration. Never remove an alias based only on static scanner output.
- EMS-0025's schedule test exercises auth/role gates, bounded reads, `mine`, field/driver eligibility, multi-occurrence creation and rollback, tenant isolation, edits/deletes, dry-run and apply behavior. The corrected hosted candidate preflight and EMS CI #88 passed on the exact EMS-0025 apply commit; future route changes still require their own candidate preflight and post-publication CI.
- `backend/scripts/dev_token.js` remains local-only pending separate review.
- Browser `localStorage` session storage, the unapproved final dispatch permission matrix, incomplete clinical encryption/key management and ePCR workflow gaps, audit anchoring/coverage, and lack of independent security/operational readiness review remain open. Do not represent EMS as ready for real patient/staff data.
- Do not bundle the next backend route migration with unrelated database, permissions, authentication, clinical or frontend changes.

## 6. Verification and delivery evidence

Record only commands actually executed and observed results. Keep these gates separate:

1. Local package construction/manifest/hash checks.
2. Protocol v3 candidate preflight: backend PostgreSQL 16 + PostGIS suite, web tests and production build.
3. Source publication and deployment receipt.
4. Post-publication EMS CI on the exact apply commit.
5. Vercel deployment and live `/api/version` confirmation.
6. Owner/browser acceptance on desktop and phone.

The EMS-0025 corrected candidate preflight and EMS CI #88 passed on exact apply commit `1db3832a162fae8f80326669e475488bfe0d5c6d`. EMS-0026 package checks are local preparation evidence only; its hosted candidate receipt, generated audit and post-publication CI must be verified after upload.

## 7. Reproducible project checks

From the repository root:

```bash
node scripts/check-project-map.mjs
node scripts/check-repository-references.mjs
```

Backend integration tests require an empty disposable PostgreSQL 16 + PostGIS database. The suite may drop the `public` schema and reset the test runtime-role password. Never use production or any database containing valuable data:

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

For a normal release, upload exactly one schema-v3 ZIP named `EMS-####-<lowercase-title-slug>.zip` directly into `uploads/` using GitHub's web interface on a phone and commit to `main`. Do not extract it, upload inner files individually, use local Git, use a root `ems-update.zip` or manually click **Run workflow**. A normal `uploads/` commit triggers Protocol v3 automatically. Exactly one pending ZIP is allowed.

Never include `.github/workflows/` in an ordinary package. Never weaken base-commit ancestry, changed-target hashes, archive-membership, registry merge, HANDOFF or database-approval guards to force a release.

## 9. Next action

After EMS-0026 is uploaded, verify its updater receipt, generated `EMS-0026-reference-audit.md`, all backend/PostGIS tests, web tests/build and post-publication CI on the exact apply commit. Review the new route references and confirm the old Schedule path is only a compatibility re-export. Then select the next backend domain from the refreshed audit and prepare a separate regression gate before moving it. Preserve tenant context, RLS, authorization, audit behavior and the no-real-data boundary.

<!-- EMS-HANDOFF-RECONCILIATION:START -->
### HANDOFF merge reconciliation (automatically maintained)

Release **EMS-0026** merged cleanly with the current `main` handoff. The updater strips and regenerates the machine metadata marker separately from human text.
<!-- EMS-HANDOFF-RECONCILIATION:END -->
