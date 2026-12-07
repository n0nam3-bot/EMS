# EMS-0010 Release Manager audit

## Release identity and source evidence

- Release: `EMS-0010`, sequence 10; previous sequence 9.
- HANDOFF: revision 10; embedded base revision 9.
- Last independently resolved pre-EMS-0009 source HEAD: `94107c0d787e803c755e973f4c585935083017c2`. This is provenance only, not a claim that it is the current post-EMS-0009 `main` HEAD.
- Owner reports EMS-0009 Dispatch care-level validation was successfully applied about two hours before this package correction. The exact EMS-0009 apply commit SHA, updater run ID, permanent receipt and post-publication CI run were not independently retrievable in this session because the public GitHub raw/Actions views were returning cached EMS-0008 data. This uncertainty is explicitly recorded; no commit/run ID is invented.
- EMS-0009 HANDOFF base file SHA-256: `a51ee829c4b8d1f6539a6197a723ab03da367c84264dac2fc449956ec9c22f7e`. The bytes are copied from the exact HANDOFF.md payload in the EMS-0009 dispatch package provided by the prior release chain.
- Source target base hashes for application files are carried forward from the prior Release Manager candidate. EMS-0009 dispatch changed the dispatch console, call form, dispatch helper/tests, registry and HANDOFF; it did not change the Release Manager backend/API/UI targets. Protocol v3 must still recheck every base hash against live `main` and reject before writing if a target differs.
- Manifest schema: v3; `project_registry.mode=merge_current`; `requires_database: false`.

## First hosted candidate preflight and correction (owner-provided log)

The first uploaded EMS-0010 candidate reached **Run every backend integration test against disposable PostGIS BEFORE production migration** and failed with exit code 1. The backend suite reported **98 tests: 97 passed, 1 failed**. The only failing assertion was `backend/tests/api-client.test.js:117`: the endpoint returned `releaseSequence: 10`, while the test still expected `9`. This is a stale test expectation, not an application/API version defect. The corrected replacement changes that assertion to `10`; the test and full hosted preflight must run again before publication.

The same log includes `permission denied for table audit_log` from the intentional negative-permission path exercised by the separate `no audit, no access` test; that test passed. The `actions/upload-artifact@v4` Node.js 20 deprecation notice is a warning, not the failure. The workflow's backend preflight step exits before the later web test/build and before any production migration or source publication. The original candidate ZIP remains in `uploads/` because the Protocol-v3 workflow deliberately retains failed packages for diagnosis/retry.

**Correction in this replacement:** `backend/tests/api-client.test.js` now asserts `version.releaseSequence === 10`, matching `backend/backend_version.js` (`EMS-0010`, sequence 10, backend build 19). No runtime version behavior, database schema, DDL, tenant permissions or deployment workflow logic changes as part of this correction. The corrected assertion was syntax-checked and the version module contract was locally checked; a fresh disposable-PostGIS hosted run is still required.

## Files included

| Path | Operation | Purpose |
|---|---|---|
| `.ems-project.json` | update | Set project release identity to EMS-0010 / sequence 10 / HANDOFF revision 10 via merge-current. |
| `HANDOFF.md` | update | Current EMS-0010 state, owner-reported EMS-0009 application, Release Manager design, setup state, checks and next steps. |
| `backend/backend_version.js` | update | EMS-0010 / sequence 10 / backend build 19. |
| `backend/server.js` | update | Health marker 18 → 19 for new backend Release Manager routes. |
| `backend/backend_routes_platform.js` | update | Platform-admin-only release catalog and deployment queue APIs; setup text points to EMS-0010 guide. |
| `backend/platform_release_manager.js` | create | GitHub App JWT, scoped installation token, receipt catalog validation and workflow dispatch. |
| `backend/tests/platform-release-manager.test.js` | create | Receipt, JWT, release catalog, workflow dispatch and missing configuration tests. |
| `backend/tests/auth-admin.test.js` | update | Company-user and unauthenticated access rejection coverage. |
| `backend/tests/api-client.test.js` | update | Public version assertions EMS-0010 / sequence 10 / build 19. |
| `web/src/consoles/platform_console.jsx` | update | Release Manager embedded in Platform Administration. |
| `web/src/components/release_manager.jsx` | create | Receipt-backed dropdown, shared target, confirmation and queued result. |
| `web/src/__tests__/release_manager.test.jsx` | create | Tests current EMS-0010 with EMS-0011 as next selectable; shared-only deployment. |
| `web/src/__tests__/ems_version.test.jsx` | update | About EMS/public version assertions EMS-0010 / sequence 10 / build 19. |
| `releases/EMS-0010/*` | create | Changelog, audit, setup, workflow reference copy, release manifest and exact EMS-0009 HANDOFF backup. |

The protected workflow already installed by the owner at `.github/workflows/deploy-release.yml` is not reinstalled by this ZIP. A copy under `releases/EMS-0010/deploy-release.yml` is retained as an audit/reference artifact.

## Design and safeguards

1. `GET /platform/releases` is behind the existing `platformAuth` middleware; the GitHub App private key stays server-side in Vercel Production variables.
2. The catalog includes only receipts matching repository identity, release ID/sequence, SHA-256, successful candidate preflight, timestamp and no-DDL requirement.
3. `POST /platform/releases/deploy` accepts only an exact receipt-backed release ID and `target: "shared"`; it refuses same/older versions.
4. The browser cannot supply an arbitrary commit SHA, branch, Vercel project or company ID.
5. The installed protected workflow resolves the exact apply commit, validates the permanent receipt and version source, refuses rollback/DDL, serializes deployments and uses the existing EMS Vercel project.
6. The owner reports the GitHub App, its repository installation and all three `EMS_RELEASE_GITHUB_APP_*` Production variables already exist. The one-time guide asks not to recreate them. The three GitHub Actions Vercel secrets remain to be checked: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.
7. Bootstrap uses the existing Vercel Git production deployment. Only after `/api/version` confirms EMS-0010 production should Vercel Ignored Build Step be changed to **Only build preview**.
8. This release remains shared across all companies. Company-isolated rollout remains R19; no per-company version label is written.
9. No DDL, database migration, tenant schema change, permission-matrix change or account reset.

## Local checks actually run for this corrected package

- After the preflight correction, `node --check` passed for `backend/backend_routes_platform.js`, `backend/backend_version.js`, `backend/server.js`, `backend/platform_release_manager.js`, `backend/tests/platform-release-manager.test.js`, `backend/tests/auth-admin.test.js` and `backend/tests/api-client.test.js`.
- After the correction, `node --test backend/tests/platform-release-manager.test.js` — 4 tests passed, 0 failed.
- After the correction, a local `publicEmsVersion()` smoke check returned `EMS-0010`, sequence `10`, backend build `19`; the updated `backend/tests/api-client.test.js:117` now expects sequence `10`.
- The complete `npm test` backend/PostGIS integration suite was not rerun locally after correction because this runtime has no PostgreSQL/PostGIS server or `psql`; the next hosted disposable-PostGIS candidate run is mandatory.
- TypeScript `transpileModule` JSX parsing accepted `web/src/components/release_manager.jsx`, `web/src/consoles/platform_console.jsx`, `web/src/__tests__/release_manager.test.jsx` and `web/src/__tests__/ems_version.test.jsx`.
- PyYAML duplicate-key validation parsed the retained protected workflow reference; its embedded Bash scripts passed `bash -n` (see package validation summary).
- ZIP CRC validation passed. The archive has 21 unique members: 19 payload files plus exactly two Protocol-v3 control members. Every payload SHA-256, the embedded HANDOFF base SHA-256, and exact member set matched the manifest.
- Release metadata validated as schema v3, EMS-0010 / sequence 10 / previous 9, HANDOFF revision 9→10, `merge_current`, `requires_database:false`.
- The final archive SHA-256 is supplied in the companion `EMS-0010-PACKAGE-SHA256.txt` file, not embedded in this audit, to avoid a self-referential hash.

These are local source/package checks. They do not replace the hosted Protocol-v3 candidate tests and production build.

## Not claimed / still required

- Full backend PostgreSQL 16 + PostGIS suite, web Vitest suite, production build and hosted Protocol-v3 candidate preflight are not claimed as locally run in this environment. These remain mandatory on the GitHub runner before publication.
- EMS-0009 apply commit/run/receipt and current live `main` HEAD were not independently verified against the cached public GitHub views. The user-reported EMS-0009 application is recorded as `[owner report]`. The updater's live per-file SHA and three-way HANDOFF checks are the safety gate.
- The GitHub App and Vercel environment values are not inspectable from this session; their setup is `[owner report]`. GitHub Actions Vercel secrets need owner confirmation.
- The first EMS-0010 upload is pending in `uploads/` after the failed backend preflight; it was not published or applied. Replace that same pending archive with the corrected EMS-0010 ZIP and commit the replacement. A new hosted candidate run must pass the complete backend/PostGIS suite, web tests and production build before any source publication. Production deployment, `/api/version` verification, post-publication EMS CI and desktop/mobile QA remain pending.

## Commands to reproduce after repository/dependencies are available

```bash
cd backend
node --check backend_routes_platform.js
node --check backend_version.js
node --check server.js
node --check platform_release_manager.js
node --check tests/platform-release-manager.test.js
node --check tests/auth-admin.test.js
node --check tests/api-client.test.js
node --test tests/platform-release-manager.test.js
# Full npm test ONLY against a disposable PostgreSQL 16 + PostGIS test database.
npm test

cd ../web
npm ci
npx vitest run src/__tests__/release_manager.test.jsx src/__tests__/ems_version.test.jsx
npm test
npm run build
```

## Next step

The failed candidate ZIP is currently `uploads/EMS-0010-release-manager.zip`. To replace it safely, delete only that pending file through the GitHub web UI and commit the deletion (Protocol v3 treats an inbox deletion-only push as a successful no-op). Then upload the corrected `EMS-0010-release-manager.zip` with the same filename directly into `uploads/` and commit to `main`. The new upload commit automatically starts candidate preflight. Do not unzip it, click Run workflow for a normal upload, or enable database setup. Confirm all backend/PostGIS tests, web tests/build and post-publication EMS CI before calling it released. Verify `/api/version` reports EMS-0010/10/production before switching the existing Vercel project's Ignored Build Step to **Only build preview**.
