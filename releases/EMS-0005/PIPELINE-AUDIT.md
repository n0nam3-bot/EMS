# EMS Release and CI Audit — 2026-12-06

## Executive summary

This audit covers the one-time `EMS-main.zip` source snapshot supplied by the owner, the exact EMS-0001 through EMS-0004 update archives retained in the working session, their manifest metadata and file hashes, the recorded HANDOFF, and the publicly retrievable GitHub Actions workflow snapshots. The bootstrap package and Protocol-v3/diagnostic-CI companions were then updated with the audit findings and additional token/branch-race safeguards.

**The R7/R8 CI failure cause is not yet known.** The owner reports that R7 failed, R8 was successfully unzipped, and the EMS CI run after R8 failed. The actual R7/R8 backend/web job logs, run identifiers, checked-out source SHA and first exception were not included in the audit materials. It would be inaccurate to attribute those failures to a particular source file or migration without those logs.

The available evidence does show that the release archive chain is internally consistent: R7 (EMS-0003, sequence 3) is the required predecessor of R8 (EMS-0004, sequence 4); R7's changed source-target base hashes align with the EMS-0002 output; R8's HANDOFF base aligns with the R7 target handoff; and the R8 appearance stylesheet bases match the exact post-EMS-0001 R17/R18 stylesheet payloads. R8's successful unpack is therefore consistent with the project registry having advanced through sequence 3. This is evidence about release ordering, not test correctness.

The bigger process flaw is that the existing updater validates/stages and publishes a release before the separate `workflow_run` EMS CI reports whether the full backend/PostGIS suite, web tests and production build pass. That allows a broken source release to be published before CI turns red. The existing CI workflow also does not retain convenient job-specific failure artifacts. Protocol v3 is prepared to correct both issues and to replace root `ems-update.zip` with a versioned `uploads/` inbox that auto-processes when committed to `main`.

## Scope and evidence boundaries

### Materials inspected

- One-time owner-supplied source snapshot `EMS-main.zip`, source marker `50fec357067d6039f3c67beef1a54782f7abdbcf`, 427,825 bytes, without `.git` metadata.
- EMS-0001 combined R17/R18 source archive (schema v1; database upgrade required).
- EMS-0002 backend SQL/test repair archive (schema v2; no DDL).
- EMS-0003 R7 Reports/timeline archive (schema v2; no DDL).
- EMS-0004 R8 Audit Trail archive (schema v2; no DDL).
- The later schema-v2 workflow companion that supports `project_registry.mode=merge_current`.
- The newer prepared Protocol-v3 updater and CI workflow files.
- HANDOFF and the one backend log archive previously supplied for EMS-0001.
- Public raw GitHub snapshots of `.github/workflows/update-and-setup.yml` and `.github/workflows/ci.yml`.

### What is not established

- The current full 40-character `main` HEAD could not be independently resolved from the public API endpoint in this session. The public raw GitHub pages available during the audit returned an older handoff/workflow snapshot than the owner-reported EMS-0003/0004 state. Treat these raw pages as stale/cached evidence, not as proof of the current deployed workflow contents.
- No actual R7/R8 CI diagnostic archive or run-specific failure log was supplied. The exact red job, first exception, checked-out SHA, and test counts are unknown.
- No fresh production database backup or migration status was independently checked.
- No live browser/phone acceptance was performed during this audit.

The source snapshot SHA `50fec357...` is historical provenance only; it is not asserted as current `main`. Protocol v2/v3 uses per-file hashes and runtime branch identification rather than treating that one-time snapshot as a permanent current base.

## Release chain inspection

| Release | Feature / contents | Sequence / HANDOFF | Database | Audit finding |
|---|---|---:|---:|---|
| EMS-0001 | Combined R17 Light-mode and R18 Field Personnel / driver eligibility source; `crew_members.can_drive` migration | 1 / revision 1 | Required | Schema-v1 archive based on the one-time snapshot. The owner later applied this source/migration. The original post-update backend CI was red. |
| EMS-0002 | Backend nullable-parameter SQL fix and R18 test-fixture repair | 2 / revision 2 | Not required | Owner subsequently confirmed “It worked.” Exact successful run/commit/test counts were not supplied. The archive's `HANDOFF.md` differs from the embedded base when replayed mechanically because the updater merges the live handoff at runtime; this is not an application source-target mismatch. |
| EMS-0003 | R7 event-ledger Reports and per-call timeline | 3 / revision 3 | Not required | Changed backend/report/UI/test target hashes align with the EMS-0002 payload chain. Owner reports R7 failed; actual failing logs are absent. |
| EMS-0004 | R8 Audit Trail UI, demo-only Investigations label, semantic theme tokens | 4 / revision 4 | Not required | Source-target bases align with the intended R7 output and the post-EMS-0001 appearance files. Owner reports the archive unzipped but subsequent EMS CI failed. Actual failing logs are absent. |

Important hash/chain checks:

- EMS-0002 modifies `backend/backend_routes_admin.js`, `backend/server.js`, `backend/tests/auth-admin.test.js`, HANDOFF and the release registry signal. Its `requires_database` is false because EMS-0001 already added `can_drive`.
- EMS-0003 modifies `backend/backend_routes_reports.js`, `backend/server.js` (health build 17 → 18), the backend Reports-related test file, Reports UI, web render tests, HANDOFF and the release registry signal. Its manifest source-target hashes match the EMS-0002 payloads where those targets overlap.
- EMS-0004 modifies README, app navigation, creates the Audit console and UI test, updates Compliance, appearance stylesheets, HANDOFF and registry signal. It makes no backend/schema change. Its appearance stylesheet base hashes are exactly the post-EMS-0001/R17/R18 payloads:
  - `web/src/appearance.css`: `93f88f8590bdf26c1a193d3e41d696e8a28445b25c84482a27c52397c0f9ee3d`
  - `web/src/appearance_light_fixes.css`: `40dd4a885db152879e33492a00a3d06b4ead0e2649cf08dbba39486adb2d25c2`
- EMS-0004 declares `previous_sequence: 3` and HANDOFF base revision 3. If the schema-v2 updater accepted this manifest and advanced the registry, that is consistent with EMS-0003 having been published first. It is not evidence that R7's CI passed.

## Findings

### 1. R7/R8 CI failures cannot be attributed from the available logs

EMS-0001 had a known backend regression (PostgreSQL `42P08` from an untyped nullable `$1` in a `CASE` expression) and cascading R18 fixtures. EMS-0002 corrected that issue and the owner confirmed it worked. Do not carry that old exception forward as the cause of R7/R8 failures: it is not evidence about the later runs.

R7 adds both a Reports backend query and tests; R8 adds a new Audit UI test and changes the app route/appearance styles. Since EMS CI runs the accumulated full suite, an R8 failure can be caused by an R7 regression that persists, an R8-only regression, a shared fixture/environment issue, or dependency/build behavior. The first failing exception in the actual log is needed to distinguish these.

### 2. Existing update flow publishes before the post-update test outcome

The v2.2 flow validates and stages files, runs any explicitly selected database step, commits/pushes source, and relies on a separate `workflow_run` EMS CI run. Tests therefore report after source publication. A red CI can occur after the source is already visible to Vercel. This is the most important release-ordering weakness to fix.

### 3. Existing CI did not produce compact failure artifacts

The public raw CI workflow snapshot shows backend PostgreSQL 16 + PostGIS tests and web tests/build, but installs/tests/builds run directly without `tee` logs and `actions/upload-artifact` on failure. GitHub's raw job logs exist, but the owner has to download a larger job-log ZIP or copy a long log. The replacement CI companion retains separate backend and web log artifacts for 90 days.

### 4. Current archive workflow is manual and uses a fixed root filename

The current public workflow snapshot uses `workflow_dispatch` and a single root `ems-update.zip`. The owner must commit the archive, open Actions, and manually click Run workflow. Renamed files or multiple archives are rejected. This convention does not produce filenames that identify the EMS release/title in the upload path.

### 5. Global ZIP ignore needs a deliberate inbox exception

The repository `.gitignore` contains a global `*.zip` ignore. The pipeline bootstrap adds `!uploads/*.zip` so versioned release packages are explicitly trackable in the Git inbox without unignoring ZIPs elsewhere.

### 6. R8 Audit Trail has a privacy review item

`web/src/consoles/audit_console.jsx` appends free-text `detail.reason` into visible audit detail (truncated). The reason is not necessarily a structured, safe field; it can contain an identifier or narrative. This is not a proven cause of CI failure. Before R8 acceptance, replace it with a neutral `Reason recorded` indicator or omit it and add a test proving raw free text is not rendered.

### 7. R7 dispatch interval definition needs an owner-facing acceptance check

R7 prefers `incidents.dispatched_at` and falls back to the first `unit_assigned` event if absent; later intervals use the event/assignment ledger. That is a mixed source definition, not a pure all-events calculation. Confirm that `dispatched_at` is the authoritative call-dispatch time and that the fallback is acceptable; keep missing timestamps as NULL and test multiple responding units.

### 8. Public `uploads/` has a Git-history trade-off

A committed ZIP in a public repository is visible in the upload commit and remains in public Git history after the updater deletes it from the latest tree. The inbox is suitable only for code/test/documentation packages without secrets or real records. For confidential packages, use a private artifact/release channel instead.

## Protocol v3 design

### Versioned inbox and automatic processing

- One direct `uploads/EMS-####-<lowercase-title-slug>.zip` is accepted at a time.
- The archive filename must match the manifest release ID and `release.archive_filename`; the manifest also declares a human-readable title.
- Committing an archive to `main` under `uploads/*.zip` automatically starts Update and set up. Normal releases need no manual unzip and no manual Run workflow click.
- Manual `workflow_dispatch` remains only as an explicit retry path with an exact `uploads/<filename>.zip` input.
- A per-release concurrency group and a one-pending-package rule prevent ambiguous concurrent processing.

### Release identity and validation

- Log the exact checked-out `main` SHA at job start, archive filename, archive SHA-256, release ID/title/sequence and HANDOFF revision.
- Validate project identity, monotonic release sequence, HANDOFF revision and marker, exact ZIP membership, CRC/size limits, safe paths, symlink restrictions, payload hashes, per-file base hashes and `HANDOFF` merge.
- Preserve the exact source ZIP as a 90-day Actions artifact. On failure, retain the package in `uploads/` and attach a 90-day failure-diagnostics artifact.
- Successful releases commit a JSON receipt under `uploads/processed/EMS-####.json`, including package hash, source SHA, run ID and migration/preflight status.

### Preflight before production changes

1. Check out `main`, identify the package and validate its manifest/hashes.
2. Stage candidate source in the Actions runner workspace only.
3. Run backend `npm ci` and the entire serial backend suite against the disposable PostgreSQL 16 + PostGIS 3.4 service on Node 26.
4. Run web `npm ci`, `npm test` and `npm run build` on Node 26.
5. If any test/build fails, stop. Do not touch the production database and do not publish source. Retain exact failure logs and source archive.
6. Only after all preflight checks pass, consult manifest `requires_database`. If true, perform the guarded production schema classification/base migration/existing-schema transaction using the configured owner/migration secrets. If false, skip production DDL.
7. Run only explicitly selected account bootstrap actions (default OFF).
8. Publish source only after required DB/bootstrap work succeeds. Remove the ZIP from the current inbox tree, commit the receipt, then allow the separate post-publication EMS CI workflow to verify the commit.

### CI diagnostic workflow

- Ignore `uploads/**` commits on push/PR, so uploading a ZIP does not run tests against old source.
- Keep the successful updater `workflow_run` trigger because the updater's `GITHUB_TOKEN` source push does not start ordinary push-triggered workflows.
- Use Node 26 and the same PostGIS service/runtime as preflight.
- Tee backend install/tests and web install/tests/build into separate log files and upload a per-job diagnostics artifact on failure (90-day retention).

## Additional reliability recommendations

1. Do not submit another release while the current updater or CI run is active/failed; process one release at a time.
2. Require both preflight and post-publish CI to be green. A green UI/parse check is not a substitute for PostgreSQL/PostGIS or real-browser checks.
3. For production DDL, configure a protected GitHub Environment with required approval, require a recent database backup/snapshot, and use additive/backward-compatible migration design. A source rollback does not reverse a database migration.
4. Keep Node version 26, PostgreSQL 16 + PostGIS 3.4, lockfiles, and `npm ci` consistent across preflight and CI.
5. Keep a release receipt for archive name/hash, validated main SHA, release sequence, HANDOFF revision, tests, DB result, final source commit and run IDs.
6. Add post-deploy synthetic smoke checks (sign-in with test account, synthetic call create/assign/lifecycle, Reports timeline and Audit verification with synthetic audit data) before owner acceptance. Never put real records in tests/logs.
7. Fix the R8 `detail.reason` redaction finding and confirm R7's dispatch timestamp source definition before closing those features.
8. Keep R17 visual acceptance and R18 personnel/driver operational acceptance open until desktop/phone browser checks are recorded by the owner.


### 9. Preflight token and branch-race isolation

The v3 companion received an additional security/reliability pass before delivery:

- The updater checkout sets `persist-credentials: false`; the repository write token is not left in `.git/config` while untrusted package contents, npm install scripts, backend tests, web tests or the Vite build execute.
- The write token is injected only into the final trusted publish step, which commits the already-tested files and supplies the token to a one-command Git HTTP extra header. It is unset immediately after the push.
- The workflow compares remote `refs/heads/main` with the exact HEAD recorded before preflight immediately before any production database work and again immediately before source publication. If `main` moves during tests, it stops before the production DB. If it moves during the migration window, publication is refused rather than overwriting a newer commit; the additive/backward-compatible migration requirement still applies to this residual narrow race.
- The diagnostic EMS CI companion also sets `persist-credentials: false` for both jobs. It needs read-only source checkout but does not expose even that token to npm test/build code.

These protections are local workflow-source checks and synthetic validations only. They have not yet run in GitHub Actions. The one-time workflow installation must be followed by a test release and review of its run summary/artifacts before normal automated releases are trusted.

### 10. R8 audit detail discrepancy

The current R8 UI helper allowlists most metadata keys and strips URL query strings, but it still renders `detail.reason` verbatim (truncated to 100 characters) at `web/src/consoles/audit_console.jsx` in `detailSummary()`. This contradicts the surrounding comment that free-text record values are excluded. The R8 UI test covers unknown keys and URL query stripping but does not assert that `reason` is omitted. This is a confirmed source issue, not a confirmed CI failure. Before R8 privacy acceptance, change this to a neutral `Reason recorded` indicator or omit it and add a direct raw-reason non-rendering test.

## Required acceptance before R7/R8 are closed

- Actual R7 and R8 backend/web failure artifacts reviewed; root causes mapped to exact source/test lines.
- Full backend/PostGIS test suite passes on the same candidate source.
- Full web/Vitest test suite and production build pass on the same candidate source.
- R7 timeline validated with missing event taps, multiple units and conflicting `unit_status_history` decoys; metric definitions accepted.
- R8 Audit roles, tenant isolation, hash-chain verification, paging/filter behavior and raw free-text redaction tested with synthetic data.
- `/api/health` confirms build 18 after R7; R8 does not change the backend marker.
- R17/R18 desktop/phone Light/Dark and staffing/driver eligibility acceptance are separately recorded; green CI alone does not close visual/operational acceptance.

Until these checks are complete, R7/R8 are source-published/owner-reported with CI acceptance **not verified**; do not advance to R9 feature work.


## Additional Protocol-v3 event guard

The final audit pass identified an inbox edge case worth guarding: removing an already-processed or abandoned `uploads/*.zip` is itself a push whose changed paths match the workflow filter. The final Protocol-v3 package-identification step uses `git diff --diff-filter=ACMR` so deletion-only events are treated as successful no-ops. It also records the exact branch SHA and a package-identification log. If a package cannot be identified (for example, multiple new archives in one commit), the failure artifact includes all pending inbox ZIPs and the identification log. This guard is included before the one-time workflow installation; it has not yet been exercised on GitHub Actions.


## Local validation of the bootstrap and Protocol-v3 companions

The final EMS-0005 bootstrap archive is `ems-update.zip`, 111,151 bytes, SHA-256 `1810d88041155cc36bc3aded85d6a4fcdd3d67ed62308634cfd92d6b9cd05439`. The root HANDOFF runbook was additionally reconciled so all root `ems-update.zip` instructions are explicitly historical/bootstrap-only and §4.8 is the canonical current transition/future upload procedure. It contains exactly the control manifest, embedded base HANDOFF and seven declared payload files. ZIP CRC and every payload SHA-256 were checked.

Local tests completed after the last workflow edits:

- Existing v2.2 validator: the exact EMS-0005 package was accepted in a synthetic EMS-0004 Git checkout; seven payloads staged, HANDOFF revision 4→5, release sequence 4→5, `requires_database=false`, no overlap blocks.
- Protocol-v3 validator: a synthetic sequence-6 package was accepted in a synthetic EMS-0005 checkout; project registry advanced 5→6 and HANDOFF 5→6. A negative test modified `README.md` after package creation and was rejected before writes with `Target file changed since this delta was prepared: README.md (SHA-256 mismatch)`.
- Inbox event detector: an added `uploads/EMS-0006-…zip` was identified with its SHA-256; a deletion-only push produced a successful no-op and did not become a false release.
- YAML parse: v3 updater, diagnostic CI and v2.2 fallback workflow parsed.
- Shell syntax: `bash -n` passed all 14 v3 updater run blocks, all 7 CI run blocks and all 8 v2.2 updater run blocks. YAML parsing also passed for all three workflow companions.
- Embedded Python: 3 v3 updater heredocs and 2 v2.2 updater heredocs compiled.
- Source syntax: `node --check` passed all 41 backend `.js` files; TypeScript `transpileModule` parser passed 19 frontend JSX/TSX files; PostCSS parsed both appearance stylesheets.

Not run: full backend/PostgreSQL/PostGIS integration suite, full Vitest web suite, Vite production build, production DB migration, live GitHub Actions, or live desktop/mobile browser acceptance. This execution environment is Node `v22.16.0`, while CI is Node 26; Docker/PostgreSQL/PostGIS and installed npm dependencies are unavailable. These are not claimed as passed. The actual R7/R8 CI failure causes remain unknown until the new diagnostic CI companion is installed and its artifacts reviewed.
