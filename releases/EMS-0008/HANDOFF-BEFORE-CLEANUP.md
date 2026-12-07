<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0007","release_sequence":7,"revision":7} -->
# HANDOFF — EMS Dispatch & Operations Platform

> **Read this entire file at the start of every new chat.** This is the project's operating record: current state, execution rules, architecture invariants, owner decisions, known issues, roadmap, delivery workflow and evidence history. If another project document conflicts with this file, use this file as the operational source of truth and correct the stale document.

| | |
|---|---|
| Repository | <https://github.com/n0nam3-bot/EMS> — public, default branch `main` |
| Clone URL | `https://github.com/n0nam3-bot/EMS.git` |
| Live development site | <https://ems-delta-indol.vercel.app/> |
| Direct handoff | <https://github.com/n0nam3-bot/EMS/blob/main/HANDOFF.md> |
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0005 (overlap 1)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0001 (overlap 1)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
| Last independently CI-verified source commit | **`dc74f1b60f938eb10756f62cf91b4b588fbff18c`** (`dc74f1b`), parent `7e2e958`; Update and set up #28 succeeded and EMS CI #12 passed. This remains the last recorded green source/CI baseline. |
| Latest source snapshot examined in this session | **`50fec357067d6039f3c67beef1a54782f7abdbcf`**. This full SHA is the ZIP archive comment in the one-time `EMS-main.zip` source snapshot supplied by the owner. The archive contains 97 files / 109 entries, has SHA-256 `44de4366b3104db58db6a3efb767b976b2e7a785bd87d3c4448f1b5991958c9b`, and contains no `.git` history. The snapshot includes `web/src/appearance_light_fixes.css` imported by `web/src/main.jsx`. The SHA is an archive-provided source marker; live `main` ancestry/HEAD and post-snapshot CI were not independently verified because GitHub, raw GitHub and codeload DNS requests failed in this execution environment. Re-check live `main` before every later edit. |
| Current source snapshot / health marker | Source snapshot `50fec357...`; backend health build marker **15** in `backend/server.js`. Do not infer that CI passed on `50fec357` from the older green run on `dc74f1b`. |
| CI configuration baseline | `.github/workflows/ci.yml` is in the current source snapshot; it uses Node 26, PostgreSQL 16 + PostGIS, backend tests, web tests/build, ZIP/workflow-file path ignores, and a post-success `workflow_run` trigger after `Update and set up`. |
| Test tooling baseline | `backend/package.json` discovers `tests/*.test.js` serially; `web/vite.config.js` passes `--no-webstorage` to Vitest fork workers only on Node &amp;gt;=25. Exact local/CI-equivalent commands are in §9.6. |
| Latest verified CI result | **EMS CI #12 passed** on `dc74f1b` (2026-12-04 America/New_York; GitHub timestamp Dec 5 UTC). GitHub listed PostgreSQL 16 + PostGIS backend tests and web tests/production build as successful. No CI result for source snapshot `50fec357` is established here. |
| Live UI status | Owner confirms the Dark/Light selector and expanded New Call control are visible. Owner reports unresolved Light-mode problems in Team, OPS, Schedule and the map key after the earlier CSS-only delivery. R17 source is present in the `50fec357` snapshot, but R17 remains open until the owner&amp;#x27;s reported surfaces are visibly corrected and desktop/phone QA is recorded. |

INCOMING RELEASE VERSION EMS-0001 (preserved)
| Project identity | `n0nam3-bot/EMS` (`.ems-project.json` is authoritative) |
| Current applied release | **EMS-0002** (sequence 2; owner confirmed “It worked” after the corrected backend release. Exact publication commit, workflow run number and CI test totals were not supplied; do not invent them.) |
| Next HANDOFF revision | **4** (EMS-0004 target marker; base revision 3 follows EMS-0003) |
| Update protocol | **2.2 installed and used for EMS-0002 [owner report].** It resolves current `main` at runtime, uses exact per-source SHA-256 preconditions, three-way merges the embedded-base HANDOFF with conflict-preserving blocks, and merges the current `.ems-project.json` registry rather than depending on a timestamp-sensitive prepared file. Routine source releases do not require another workflow replacement unless the protocol itself changes. |
| Last independently CI-verified source commit | **`dc74f1b60f938eb10756f62cf91b4b588fbff18c`** (`dc74f1b`), parent `7e2e958`; Update and set up #28 succeeded and EMS CI #12 passed. This remains the last recorded green source/CI baseline. |
| Latest full SHA in owner-supplied CI evidence | **`a960272ffc316bddb526da90ece57e8db0dd4938`**, the commit checked out by the failed EMS-0001 backend log archive `128458325609`. EMS-0002 was subsequently reported as working, but its exact source commit was not supplied. Treat this SHA as history/provenance, not current `main` HEAD; protocol v2.2 resolves live HEAD at update time. |
| EMS-0002 backend CI repair / health marker | **Applied per owner report.** Base provenance `a960272ffc316bddb526da90ece57e8db0dd4938`; fixes the nullable PostgreSQL parameter typing and R18 backend fixtures/assertions, health marker **16 → 17**. No DDL; `requires_database: false`. |
| CI configuration baseline | `.github/workflows/ci.yml` is in the current source snapshot; it uses Node 26, PostgreSQL 16 + PostGIS, backend tests, web tests/build, ZIP/workflow-file path ignores, and a post-success `workflow_run` trigger after `Update and set up`. |
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0004 (overlap 1)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
&amp;lt;details&amp;gt;
&amp;lt;summary&amp;gt;Concurrent HANDOFF edits retained — EMS-0003 (overlap 1)&amp;lt;/summary&amp;gt;

&amp;lt;pre&amp;gt;
CURRENT MAIN VERSION (preserved)
&amp;amp;lt;details&amp;amp;gt;
&amp;amp;lt;summary&amp;amp;gt;Concurrent HANDOFF edits retained — EMS-0002 (overlap 1)&amp;amp;lt;/summary&amp;amp;gt;

&amp;amp;lt;pre&amp;amp;gt;
CURRENT MAIN VERSION (preserved)
| Test tooling baseline | `backend/package.json` discovers `tests/*.test.js` serially; `web/vite.config.js` passes `--no-webstorage` to Vitest fork workers only on Node &amp;amp;amp;amp;gt;=25. Exact local/CI-equivalent commands are in §9.6. |
| Latest verified CI result | **EMS CI #12 passed** on `dc74f1b` (2026-12-04 America/New_York; GitHub timestamp Dec 5 UTC). GitHub listed PostgreSQL 16 + PostGIS backend tests and web tests/production build as successful. No CI result for source snapshot `50fec357` is established here. |
| Live UI status | Owner confirms the Dark/Light selector and expanded New Call control are visible. The prepared combined R17/R18 delta replaces the earlier partial CSS-only attempt with semantic component tokens and explicit controls, map-legend and selection styling; visual acceptance remains pending. The Team assignment panel is read-only in source and OPS/server assignment paths use employee eligibility. No post-upload desktop/phone browser verification is claimed. |

COMMON BASE VERSION (for comparison)
| Last verified successful source commit / R17 delta base | **`dc74f1b60f938eb10756f62cf91b4b588fbff18c`** (`dc74f1b`), parent `7e2e958`; GitHub identifies it as “Apply validated EMS update”. R6 Phase 1 is applied. |
| Current application-source baseline | **`dc74f1b`**; backend health build marker **15**. This R17 Light-mode follow-up is CSS-only and does not change the marker. |
| CI configuration baseline | `.github/workflows/ci.yml` at `463ee77`; PostGIS backend tests, web tests/build, ZIP/workflow-file path ignores, and a post-success `workflow_run` trigger after `Update and set up`. |
| Test tooling baseline | `backend/package.json` discovers `tests/*.test.js` serially; `web/vite.config.js` passes `--no-webstorage` to Vitest fork workers only on Node &amp;amp;amp;amp;gt;=25. |
| Latest CI result | **EMS CI #12 passed** on `dc74f1b` (2026-12-04 America/New_York; GitHub timestamp Dec 5 UTC). GitHub lists PostgreSQL 16 + PostGIS backend tests and web tests/production build as successful. Exact test counts were not shown. |
| Live UI status | Owner confirms the Dark/Light selector and expanded New Call control are visible. Owner has since reported Light-mode contrast gaps in Team, OPS, Schedule and the map key. R17 provides a supplemental CSS pass; desktop/phone visual QA remains open. |
&amp;amp;amp;lt;/pre&amp;amp;amp;gt;
&amp;amp;amp;lt;/details&amp;amp;amp;gt;

INCOMING RELEASE VERSION EMS-0002 (preserved)
| Test tooling baseline | `backend/package.json` discovers `tests/*.test.js` serially; `web/vite.config.js` passes `--no-webstorage` to Vitest fork workers only on Node &amp;amp;amp;gt;=25. Exact local/CI-equivalent commands are in §9.6. |
| Latest CI evidence | Last green result remains **EMS CI #12** on `dc74f1b`. The supplied backend run on `a960272` ran 92 tests: **83 passed, 9 failed**. Root error `42P08` was a nullable `$1` parameter reused in a CASE expression in `backend_routes_admin.js`; dependent failures and R18 fixture issues are recorded in §10.22/§14. Do not mark EMS-0002 CI green until GitHub reruns it. |
| Live UI status | R17/R18 source was published at `a960272`; the associated Update and set up workflow succeeded (the CI workflow was triggered with `workflow_run.conclusion=success`). Database migration therefore completed before source publication. Backend CI is currently red; EMS-0002 addresses the failures. Real desktop/phone visual acceptance remains pending. |

COMMON BASE VERSION (for comparison)
| Test tooling baseline | `backend/package.json` discovers `tests/*.test.js` serially; `web/vite.config.js` passes `--no-webstorage` to Vitest fork workers only on Node &amp;amp;amp;gt;=25. Exact local/CI-equivalent commands are in §9.6. |
| Latest verified CI result | **EMS CI #12 passed** on `dc74f1b` (2026-12-04 America/New_York; GitHub timestamp Dec 5 UTC). GitHub listed PostgreSQL 16 + PostGIS backend tests and web tests/production build as successful. No CI result for source snapshot `50fec357` is established here. |
| Live UI status | Owner confirms the Dark/Light selector and expanded New Call control are visible. The prepared combined R17/R18 delta replaces the earlier partial CSS-only attempt with semantic component tokens and explicit controls, map-legend and selection styling; visual acceptance remains pending. The Team assignment panel is read-only in source and OPS/server assignment paths use employee eligibility. No post-upload desktop/phone browser verification is claimed. |
&amp;amp;lt;/pre&amp;amp;gt;
&amp;amp;lt;/details&amp;amp;gt;

INCOMING RELEASE VERSION EMS-0003 (preserved)
| Test tooling baseline | `backend/package.json` discovers `tests/*.test.js` serially; `web/vite.config.js` passes `--no-webstorage` to Vitest fork workers only on Node &amp;amp;gt;=25. Exact local/CI-equivalent commands are in §9.6. |
| Latest CI evidence | EMS-0001&amp;amp;#x27;s backend run on `a960272` failed with 92 tests (83 passed, 9 failed); the owner supplied the complete backend log and EMS-0002 corrected the nullable-parameter error and R18 fixtures. The owner subsequently confirmed EMS-0002 “worked.” Exact successful GitHub run number, commit SHA and test totals were not supplied. EMS-0003 R7 tests are prepared but its full PostgreSQL/PostGIS + web CI remains pending. |
| Live UI status | R17/R18 source and `crew_members.can_drive` migration were published by EMS-0001; EMS-0002 corrected the backend SQL/test regressions and the owner reports it worked. R17 real-browser desktop/phone appearance acceptance and R18 end-to-end personnel/driver acceptance remain open until recorded by the owner. R7 is the owner-directed next feature; EMS-0003 implements its event-based report and timeline source/UI, pending CI and browser acceptance. |

COMMON BASE VERSION (for comparison)
| Test tooling baseline | `backend/package.json` discovers `tests/*.test.js` serially; `web/vite.config.js` passes `--no-webstorage` to Vitest fork workers only on Node &amp;amp;gt;=25. Exact local/CI-equivalent commands are in §9.6. |
| Latest CI evidence | Last green result remains **EMS CI #12** on `dc74f1b`. The supplied backend run on `a960272` ran 92 tests: **83 passed, 9 failed**. Root error `42P08` was a nullable `$1` parameter reused in a CASE expression in `backend_routes_admin.js`; dependent failures and R18 fixture issues are recorded in §10.22/§14. Do not mark EMS-0002 CI green until GitHub reruns it. |
| Live UI status | R17/R18 source was published at `a960272`; the associated Update and set up workflow succeeded (the CI workflow was triggered with `workflow_run.conclusion=success`). Database migration therefore completed before source publication. Backend CI is currently red; EMS-0002 addresses the failures. Real desktop/phone visual acceptance remains pending. |
&amp;lt;/pre&amp;gt;
&amp;lt;/details&amp;gt;

INCOMING RELEASE VERSION EMS-0004 (preserved)
| Test tooling baseline | `backend/package.json` discovers `tests/*.test.js` serially; `web/vite.config.js` passes `--no-webstorage` to Vitest fork workers only on Node &amp;gt;=25. Exact local/CI-equivalent commands are in §9.6. |
| Latest CI evidence | EMS-0001&amp;#x27;s backend run on `a960272` failed with 92 tests (83 passed, 9 failed); the owner supplied the complete backend log and EMS-0002 corrected the nullable-parameter error and R18 fixtures. The owner subsequently confirmed EMS-0002 “worked.” Exact successful GitHub run number, commit SHA and test totals were not supplied. EMS-0003 R7 CI/browser acceptance remains pending. EMS-0004 R8 frontend tests are added but have not run under Vitest/build or hosted CI. |
| Live UI status | R17/R18 source and `crew_members.can_drive` migration were published by EMS-0001; EMS-0002 corrected the backend SQL/test regressions and the owner reports it worked. R17 real-browser desktop/phone appearance acceptance and R18 end-to-end personnel/driver acceptance remain open until recorded by the owner. R7 is implemented in EMS-0003 but not owner-confirmed deployed/CI-accepted. EMS-0004 prepares R8 Audit Trail UI after R7; Audit role/tenant behavior reuses the existing tested API routes. |

COMMON BASE VERSION (for comparison)
| Test tooling baseline | `backend/package.json` discovers `tests/*.test.js` serially; `web/vite.config.js` passes `--no-webstorage` to Vitest fork workers only on Node &amp;gt;=25. Exact local/CI-equivalent commands are in §9.6. |
| Latest CI evidence | EMS-0001&amp;#x27;s backend run on `a960272` failed with 92 tests (83 passed, 9 failed); the owner supplied the complete backend log and EMS-0002 corrected the nullable-parameter error and R18 fixtures. The owner subsequently confirmed EMS-0002 “worked.” Exact successful GitHub run number, commit SHA and test totals were not supplied. EMS-0003 R7 tests are prepared but its full PostgreSQL/PostGIS + web CI remains pending. |
| Live UI status | R17/R18 source and `crew_members.can_drive` migration were published by EMS-0001; EMS-0002 corrected the backend SQL/test regressions and the owner reports it worked. R17 real-browser desktop/phone appearance acceptance and R18 end-to-end personnel/driver acceptance remain open until recorded by the owner. R7 is the owner-directed next feature; EMS-0003 implements its event-based report and timeline source/UI, pending CI and browser acceptance. |
&lt;/pre&gt;
&lt;/details&gt;
| R4 documentation status | **Applied** in commit `847cad8` (parent `601dedd`); the refreshed README, deployment guide, backend README and handoff are already on `main`. |
| Update workflow status | **Protocol v2.2 installed and used for EMS-0002 [owner report].** Schema-v2 archives use versioned release metadata, embedded HANDOFF base, conflict-preserving reconciliation, source-target hashes and `project_registry.mode=merge_current`. |
| R6 status | **Applied** by successful Update and set up run **#28**; source commit `dc74f1b`. Follow-up **EMS CI #12 passed**. R6 did not alter the dispatch permission matrix or database schema. |
| Health marker | EMS-0002 raised the source marker to **17**. EMS-0003 raises it to **18** for the Reports API/runtime feature. EMS-0004 is frontend/CSS/tests/docs only and does not bump the backend health marker. Verify live `/api/health` after EMS-0003; source changes do not prove Vercel publication. |

INCOMING RELEASE VERSION EMS-0005 (preserved)
| Project identity | `n0nam3-bot/EMS` (`.ems-project.json` is authoritative after Protocol v2 bootstrap) |
| Current release sequence | **EMS-0007** / sequence 7 / HANDOFF revision 7 is the next no-DDL maintenance release. It fixes the R7 Reports test ordering (unit designation asserted only after opening the timeline), creates the missing initial `uploads/README.md`, and relies on the receipt-gated EMS CI workflow already installed separately on `main`. R7/R8 remain open until full backend/PostGIS + web tests + production build are green and their separate acceptance checks are recorded. |
| Prior application release | **EMS-0004** / sequence 4 remains the last runtime-feature source release; EMS-0005 and EMS-0006 were documentation, privacy/test and pipeline-maintenance releases. EMS CI #38 (deletion-only cleanup commit `38c0277c782712a1ba221550cd22fe441464401e`) passed backend/PostGIS but failed web tests because `render.test.jsx` asserted `Medic 8` before opening the timeline that supplies that value. Production build was not reached. |
| Current HANDOFF revision | **7**, following EMS-0007 (revision 6 → 7). The first-line metadata marker must remain synchronized with `.ems-project.json`. Protocol v3 merges from the exact embedded base and preserves non-conflicting concurrent HANDOFF edits. |
| Last independently verified green CI baseline | **EMS CI #12** on `dc74f1b60f938eb10756f62cf91b4b588fbff18c` (2026-12-04). This is historical, not evidence that EMS-0003/R7 or EMS-0004/R8 passed. |
| EMS-0001 / EMS-0002 | R17/R18 combined source and `crew_members.can_drive` migration were published by EMS-0001. EMS-0001 backend CI failed (92 tests: 83 passed, 9 failed); EMS-0002 fixed the nullable PostgreSQL `$1` typing and R18 fixtures. Owner confirmed EMS-0002 worked. Exact post-fix run/commit/test totals were not supplied. |
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0007 (overlap 1)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0006 (overlap 1)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
| R7/R8 CI state | R7 attempt reported failed; R8 extracted but post-update CI reported failed. Actual backend/web run artifacts and first exceptions have not been reviewed. Do not guess a root cause or advance feature work until diagnostic logs are available and the complete CI suite passes. |
| Source HEAD | No independently verified current full SHA is recorded in this release. The public raw GitHub reader returned a stale snapshot. Do not claim `a960272...` as current HEAD; it is historical source provenance only. |
| Current update protocol | Owner&amp;amp;#x27;s R8 extraction is consistent with schema-v2 / Protocol-v2.2 release processing. A raw GitHub workflow snapshot retrieved during this audit still displayed the older schema-v1 root `ems-update.zip` workflow, so exact current branch workflow content must be reconciled during the one-time bootstrap. Use the provided v2.2 companion if the checked-in workflow does not accept schema 2 and `project_registry.mode=merge_current`. |
| Protocol-v3 status | **Prepared, not installed.** The existing versioned `uploads/` intake bridge is retained. Protocol v3 remains a separate protected-workflow replacement and must be installed through the GitHub web editor after this EMS-0005 schema-v2 bootstrap. |
| CI configuration | Current public raw snapshot has Node 26, PostgreSQL 16 + PostGIS backend tests, web tests/build and `workflow_run`; it lacks `uploads/**` path-ignore and persistent failure artifacts. EMS-0005 supplies the diagnostic CI companion. |
| Health marker | EMS-0002 raised the backend marker to 17; EMS-0003/R7 raises it to 18; EMS-0004/R8 is frontend-only. Live `/api/health` is unverified. EMS-0005 does not bump the marker. |

COMMON BASE VERSION (for comparison)
| Project identity | `n0nam3-bot/EMS` (`.ems-project.json` is authoritative) |
| Current applied release | **EMS-0002** (sequence 2; owner confirmed “It worked” after the corrected backend release. Exact publication commit, workflow run number and CI test totals were not supplied; do not invent them.) |
| Next HANDOFF revision | **4** (EMS-0004 target marker; base revision 3 follows EMS-0003) |
| Update protocol | **2.2 installed and used for EMS-0002 [owner report].** It resolves current `main` at runtime, uses exact per-source SHA-256 preconditions, three-way merges the embedded-base HANDOFF with conflict-preserving blocks, and merges the current `.ems-project.json` registry rather than depending on a timestamp-sensitive prepared file. Routine source releases do not require another workflow replacement unless the protocol itself changes. |
| Last independently CI-verified source commit | **`dc74f1b60f938eb10756f62cf91b4b588fbff18c`** (`dc74f1b`), parent `7e2e958`; Update and set up #28 succeeded and EMS CI #12 passed. This remains the last recorded green source/CI baseline. |
| Latest full SHA in owner-supplied CI evidence | **`a960272ffc316bddb526da90ece57e8db0dd4938`**, the commit checked out by the failed EMS-0001 backend log archive `128458325609`. EMS-0002 was subsequently reported as working, but its exact source commit was not supplied. Treat this SHA as history/provenance, not current `main` HEAD; protocol v2.2 resolves live HEAD at update time. |
| EMS-0002 backend CI repair / health marker | **Applied per owner report.** Base provenance `a960272ffc316bddb526da90ece57e8db0dd4938`; fixes the nullable PostgreSQL parameter typing and R18 backend fixtures/assertions, health marker **16 → 17**. No DDL; `requires_database: false`. |
| CI configuration baseline | `.github/workflows/ci.yml` is in the current source snapshot; it uses Node 26, PostgreSQL 16 + PostGIS, backend tests, web tests/build, ZIP/workflow-file path ignores, and a post-success `workflow_run` trigger after `Update and set up`. |
| Test tooling baseline | `backend/package.json` discovers `tests/*.test.js` serially; `web/vite.config.js` passes `--no-webstorage` to Vitest fork workers only on Node &amp;amp;gt;=25. Exact local/CI-equivalent commands are in §9.6. |
| Latest CI evidence | EMS-0001&amp;amp;#x27;s backend run on `a960272` failed with 92 tests (83 passed, 9 failed); the owner supplied the complete backend log and EMS-0002 corrected the nullable-parameter error and R18 fixtures. The owner subsequently confirmed EMS-0002 “worked.” Exact successful GitHub run number, commit SHA and test totals were not supplied. EMS-0003 R7 CI/browser acceptance remains pending. EMS-0004 R8 frontend tests are added but have not run under Vitest/build or hosted CI. |
| Live UI status | R17/R18 source and `crew_members.can_drive` migration were published by EMS-0001; EMS-0002 corrected the backend SQL/test regressions and the owner reports it worked. R17 real-browser desktop/phone appearance acceptance and R18 end-to-end personnel/driver acceptance remain open until recorded by the owner. R7 is implemented in EMS-0003 but not owner-confirmed deployed/CI-accepted. EMS-0004 prepares R8 Audit Trail UI after R7; Audit role/tenant behavior reuses the existing tested API routes. |
| R4 documentation status | **Applied** in commit `847cad8` (parent `601dedd`); the refreshed README, deployment guide, backend README and handoff are already on `main`. |
| Update workflow status | **Protocol v2.2 installed and used for EMS-0002 [owner report].** Schema-v2 archives use versioned release metadata, embedded HANDOFF base, conflict-preserving reconciliation, source-target hashes and `project_registry.mode=merge_current`. |
| R6 status | **Applied** by successful Update and set up run **#28**; source commit `dc74f1b`. Follow-up **EMS CI #12 passed**. R6 did not alter the dispatch permission matrix or database schema. |
| Health marker | EMS-0002 raised the source marker to **17**. EMS-0003 raises it to **18** for the Reports API/runtime feature. EMS-0004 is frontend/CSS/tests/docs only and does not bump the backend health marker. Verify live `/api/health` after EMS-0003; source changes do not prove Vercel publication. |
&amp;lt;/pre&amp;gt;
&amp;lt;/details&amp;gt;

INCOMING RELEASE VERSION EMS-0006 (preserved)
| R7/R8 CI state | EMS CI #35 on current published HEAD `75d3318bb58a88c11a6b9d744eb779474c9eae0d`: backend/PostGIS job passed; web job failed at `web/src/__tests__/render.test.jsx:777` because `findByText(&amp;quot;Critical&amp;quot;)` found both the priority cell and priority badge. EMS-0006 replaces this with an explicit two-match assertion. Separate R8 review found `audit_console.jsx` displayed arbitrary `detail.reason`; EMS-0006 omits it and adds a synthetic regression test. The EMS-0006 full suite has not run yet. |
| Source HEAD | **`75d3318bb58a88c11a6b9d744eb779474c9eae0d`** (`75d3318`), “Apply EMS-0005 (validated EMS update)”; parent `4324c06e0e89f42a43f1bdff1ff600abf2117caa`. EMS-0005 changed release records, handoff/docs and inbox housekeeping only; no application source files changed after the reconstructed EMS-0004 source targets. EMS-0006 uses this full SHA as provenance and exact per-file SHA-256 preconditions. |
| Current update protocol | **Protocol v2.2 + versioned `uploads/` intake bridge are installed.** The intake accepts one direct-child `uploads/EMS-####-title.zip`, validates schema-v2 project/release/HANDOFF counters and ZIP safety, stages exact bytes as root `ems-update.zip`, then automatically dispatches Update and set up for no-DDL packages with database/account-reset options OFF. The updater checks per-target SHA-256 and three-way merges HANDOFF. |
| Protocol-v3 status | **Prepared, not installed.** Do not install it before R7/R8 have a green full CI result and their required acceptance checks. Once EMS-0006 CI is green, install the prepared updater as a separate protected-workflow change through the GitHub web editor; do not include workflow files in routine release ZIPs. |
| CI configuration | The diagnostic CI workflow is installed. It runs the backend/PostgreSQL 16 + PostGIS job and web/Vitest + production-build job after successful updater publication, and retains separate backend/web failure logs as 90-day artifacts. EMS CI #35 confirmed backend pass and a web selector-test failure; build outcome remains unverified because web tests stopped first. |

INCOMING RELEASE VERSION EMS-0007 (preserved)
| R7/R8 CI state | EMS CI #38 on cleanup commit `38c0277c782712a1ba221550cd22fe441464401e`: backend/PostGIS passed; web failed at `web/src/__tests__/render.test.jsx:781` because the test queried `/Medic 8/` before clicking **View timeline** and loading **Call timeline**. The Reports component obtains that designation from the timeline response; component behavior is not implicated by this ordering failure. EMS-0007 moves the assertion after the timeline has loaded. EMS CI #39 was skipped after the invalid workflow-kit ZIP failed the updater validation. |
| Source HEAD | **`e54845cafb10c647287bf8a398b4d142256401da`** (`e54845c`), latest inspected `main` commit adding the incorrectly uploaded Protocol-v3 workflow repair kit under `uploads/`; its parent is `38c0277c782712a1ba221550cd22fe441464401e`. The ZIP is not an application release and is rejected by the v3 validator. EMS-0007 uses the inspected source snapshot as provenance; per-file SHA-256 is authoritative for edited targets. |
| Current update protocol | **Protocol v3 updater is installed** at `.github/workflows/update-and-setup.yml` and reads a single schema-v3 release ZIP directly from `uploads/`. It runs candidate backend/PostGIS tests plus web tests/build before production changes/publication; writes a processed receipt and removes the ZIP from the current tree only after success. The legacy `.github/workflows/uploads-intake.yml` v2 bridge must be deleted before EMS-0007 is retried; it otherwise competes for the same upload event. After removal, Protocol v3 will be the sole inbox processor and no root `ems-update.zip` is used. |
| Protocol-v3 status | **Canonical updater installed.** EMS-0007 pre-upload cleanup requires deletion of `.github/workflows/uploads-intake.yml` (if still present) and removal of the invalid workflow-kit ZIP. Do not reintroduce the v2 bridge or put loose files/setup-kit ZIPs in `uploads/`. |
| CI configuration | Diagnostic CI and its publication receipt gate are already installed on `main`. After `workflow_run`, backend/web jobs run only when the successful updater actually created a new `uploads/processed/EMS-####.json` receipt. Deletion-only/no-op inbox events do not start tests. Direct push, PR and manual CI behavior remains. Separate backend/web logs are retained for 90 days. |

COMMON BASE VERSION (for comparison)
| R7/R8 CI state | EMS CI #35 on current published HEAD `75d3318bb58a88c11a6b9d744eb779474c9eae0d`: backend/PostGIS job passed; web job failed at `web/src/__tests__/render.test.jsx:777` because `findByText(&quot;Critical&quot;)` found both the priority cell and priority badge. EMS-0006 replaces this with an explicit two-match assertion. Separate R8 review found `audit_console.jsx` displayed arbitrary `detail.reason`; EMS-0006 omits it and adds a synthetic regression test. The EMS-0006 full suite has not run yet. |
| Source HEAD | **`75d3318bb58a88c11a6b9d744eb779474c9eae0d`** (`75d3318`), “Apply EMS-0005 (validated EMS update)”; parent `4324c06e0e89f42a43f1bdff1ff600abf2117caa`. EMS-0005 changed release records, handoff/docs and inbox housekeeping only; no application source files changed after the reconstructed EMS-0004 source targets. EMS-0006 uses this full SHA as provenance and exact per-file SHA-256 preconditions. |
| Current update protocol | **Protocol v2.2 + versioned `uploads/` intake bridge are installed.** The intake accepts one direct-child `uploads/EMS-####-title.zip`, validates schema-v2 project/release/HANDOFF counters and ZIP safety, stages exact bytes as root `ems-update.zip`, then automatically dispatches Update and set up for no-DDL packages with database/account-reset options OFF. The updater checks per-target SHA-256 and three-way merges HANDOFF. |
| Protocol-v3 status | **Prepared, not installed.** Do not install it before R7/R8 have a green full CI result and their required acceptance checks. Once EMS-0006 CI is green, install the prepared updater as a separate protected-workflow change through the GitHub web editor; do not include workflow files in routine release ZIPs. |
| CI configuration | The diagnostic CI workflow is installed. It runs the backend/PostgreSQL 16 + PostGIS job and web/Vitest + production-build job after successful updater publication, and retains separate backend/web failure logs as 90-day artifacts. EMS CI #35 confirmed backend pass and a web selector-test failure; build outcome remains unverified because web tests stopped first. |
</pre>
</details>
| Health marker | EMS-0002 raised the backend marker to 17; EMS-0003/R7 raises it to **18**; EMS-0004/R8 and EMS-0005/0006 are frontend/tests/docs-only and do not bump it. Live `/api/health` is unverified. |

COMMON BASE VERSION (for comparison)
| R7/R8 CI state | R7 attempt reported failed; R8 extracted but post-update CI reported failed. Actual backend/web run artifacts and first exceptions have not been reviewed. Do not guess a root cause or advance feature work until diagnostic logs are available and the complete CI suite passes. |
| Source HEAD | No independently verified current full SHA is recorded in this release. The public raw GitHub reader returned a stale snapshot. Do not claim `a960272...` as current HEAD; it is historical source provenance only. |
| Current update protocol | Owner&#x27;s R8 extraction is consistent with schema-v2 / Protocol-v2.2 release processing. A raw GitHub workflow snapshot retrieved during this audit still displayed the older schema-v1 root `ems-update.zip` workflow, so exact current branch workflow content must be reconciled during the one-time bootstrap. Use the provided v2.2 companion if the checked-in workflow does not accept schema 2 and `project_registry.mode=merge_current`. |
| Protocol-v3 status | **Prepared, not installed.** The existing versioned `uploads/` intake bridge is retained. Protocol v3 remains a separate protected-workflow replacement and must be installed through the GitHub web editor after this EMS-0005 schema-v2 bootstrap. |
| CI configuration | Current public raw snapshot has Node 26, PostgreSQL 16 + PostGIS backend tests, web tests/build and `workflow_run`; it lacks `uploads/**` path-ignore and persistent failure artifacts. EMS-0005 supplies the diagnostic CI companion. |
| Health marker | EMS-0002 raised the backend marker to 17; EMS-0003/R7 raises it to 18; EMS-0004/R8 is frontend-only. Live `/api/health` is unverified. EMS-0005 does not bump the marker. |
</pre>
</details>
## Evidence labels

- **[verified]** — actually run or observed, with date and environment stated.
- **[code]** — read in repository source; not independently executed.
- **[owner]** — reported or decided by the owner.
- **[docs]** — stated by project documentation but not independently confirmed.
- **[unverified]** — not checked. Never upgrade this label without evidence.

---

## 0. Start-of-task instructions

```text
Project: EMS dispatch and operations platform.
Repo: https://github.com/n0nam3-bot/EMS.git (branch main)
Direct handoff: https://github.com/n0nam3-bot/EMS/blob/main/HANDOFF.md
Live site: https://ems-delta-indol.vercel.app/
Read HANDOFF.md completely. Follow AI Agent Execution Rules and Architecture & Invariants.
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0001 (overlap 2)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
Verify the current main HEAD SHA before editing using the source-retrieval fallback ladder in §0.1. A failed git clone is not a reason to ask the owner for a repository ZIP, install a plug-in, or perform local Git work.
Read every complete file being changed at the verified HEAD. Compare it with the current HEAD and preserve unrelated work.
Owner uses the GitHub web UI only. Deliver a delta-only root-level ems-update.zip with repo-relative paths, no wrapper folder, an exact schema-v1 manifest, and updated root HANDOFF.md. Give click-by-click upload/run instructions.
Update HANDOFF.md in every delivery with decisions, changed files, migration details, exact reproducible test commands, evidence, unrun checks and the next step. Future work must be recoverable from the public repository plus this file; do not ask the owner to re-send a repository ZIP.

INCOMING RELEASE VERSION EMS-0001 (preserved)
Verify the current main HEAD SHA before editing using the source-retrieval fallback ladder in §0.1. A failed git clone is not a reason to ask the owner for a repository ZIP, install a plug-in, or perform local Git work.
Read every complete file being changed at the verified HEAD. Compare it with the current HEAD and preserve unrelated work.
Owner uses GitHub web UI only. Protocol v3 reads one schema-v3 `EMS-####-<lowercase-title-slug>.zip` directly from `uploads/`; never use the old root `ems-update.zip` staging convention. A normal upload commit automatically triggers validation, candidate tests/build, required explicitly approved DDL (only when declared) and publication. Do not click Run workflow for a normal release. Manual dispatch is only for retrying an exact pending path or explicitly approving a manifest-declared database migration. Every package includes updated root HANDOFF and exact manifest/payload/base hashes. Give click-by-click instructions; never ask the owner for another full repository ZIP.
Update HANDOFF.md in every delivery with decisions, changed files, migration details, exact reproducible test commands, evidence, unrun checks and the next step. Future work must be recoverable from the public repository plus this file; do not ask the owner to re-send a repository ZIP.

COMMON BASE VERSION (for comparison)
Verify the current main HEAD SHA from GitHub before editing. Preferred: clone and compare git log --oneline -8. If clone/network access is unavailable, use the public GitHub main/commit pages and raw.githubusercontent.com at the verified SHA. Do not ask the owner for a repository ZIP merely because cloning failed.
Read every complete file being changed. Compare it with the current HEAD and preserve unrelated work.
Owner uses the GitHub web UI only. Deliver a delta-only ems-update.zip with repo-relative paths, no wrapper folder, and updated root HANDOFF.md. Give click-by-click upload/run instructions.
</pre>
</details>
Clearly distinguish what was read, what was run, what the owner reported and what remains unverified.
Today I want to: ...
```

## 0.1 Public source retrieval and no-owner-ZIP policy

The EMS repository is public. The normal source of truth is GitHub `main`, not an archive previously uploaded in a chat. The owner has explicitly provided one complete source snapshot once so this handoff can become self-sufficient. **Do not ask the owner to upload another repository ZIP as a routine prerequisite.** The owner does not use local Git and should not be asked to clone, export, attach, or manually inspect source files.

Use this retrieval ladder from the assistant's own tools/environment:

1. **Resolve the current branch SHA.** Try Git's advertised ref first:

   ```bash
   git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main
   ```

   Independently cross-check with GitHub's public API:

   ```text
   https://api.github.com/repos/n0nam3-bot/EMS/commits/main
   ```

   Read the JSON `sha`; record the full 40-character value and timestamp. The abbreviated SHA is for display only.

2. **Preferred complete checkout.** Use the clone URL in the project header, then fetch/check out `main` and inspect its recent history:

   ```bash
   git clone https://github.com/n0nam3-bot/EMS.git
   cd EMS
   git fetch origin main --prune
   git checkout main
   git log --oneline --decorate -8
   git status --short
   ```

   Verify that `git rev-parse HEAD` equals the current `main` SHA resolved in step 1. If it differs, fetch again and investigate; never assume an old working tree is current.

3. **If Git clone/transport fails, fetch a GitHub-generated source archive yourself.** Use the full SHA obtained in step 1, not an unverified moving branch name:

   ```bash
   curl -fL --retry 2 \
     "https://codeload.github.com/n0nam3-bot/EMS/zip/<FULL_40_CHARACTER_SHA>" \
     -o /tmp/ems-source.zip
   ```

   Extract it to a fresh directory. GitHub-generated ZIPs may include the commit SHA as the ZIP comment; inspect it (`unzip -z /tmp/ems-source.zip` or `zipfile.ZipFile(...).comment`) and compare it with the API SHA. A generated source ZIP does not contain `.git` history, so also retrieve the commit list/diff through the API or GitHub pages. This is an assistant-side retrieval step; it is not a request for the owner to supply an archive.

4. **If codeload is unavailable, retrieve the needed complete files at the immutable SHA.** Use:

   ```text
   https://raw.githubusercontent.com/n0nam3-bot/EMS/<FULL_SHA>/<REPO_RELATIVE_PATH>
   https://github.com/n0nam3-bot/EMS/blob/<FULL_SHA>/<REPO_RELATIVE_PATH>
   https://github.com/n0nam3-bot/EMS/compare/<BASE_SHA>...<HEAD_SHA>
   https://api.github.com/repos/n0nam3-bot/EMS/compare/<BASE_SHA>...<HEAD_SHA>
   ```

   Use the GitHub file/commit pages or API to inspect complete file contents and all intervening changes. Do not build or edit a large source file from search-result snippets, a prior chat, or a stale source snapshot.

5. **If one endpoint fails, switch endpoints/tool paths.** For example, failure resolving `github.com` through `git` does not establish that `api.github.com`, `codeload.github.com`, `raw.githubusercontent.com`, or the web reader is unavailable. Retry with another endpoint and, when possible, another available read method. Do not claim that public source is inaccessible after only one failed request.

6. **If every public source route is genuinely unavailable in the current execution environment**, state exactly which endpoints/methods failed and pause only edits that require unavailable source. Do not fabricate files or claim HEAD/diff verification. Do not reflexively shift the retrieval task to the owner or request another ZIP. Resume from public `main` when a source endpoint/tool is available.

### One-time source snapshot recorded for this handoff

The owner supplied `EMS-main.zip` once on 2026-12-04 (America/New_York). The GitHub archive comment identifies source snapshot `50fec357067d6039f3c67beef1a54782f7abdbcf`; archive SHA-256 is `44de4366b3104db58db6a3efb767b976b2e7a785bd87d3c4448f1b5991958c9b`; it contains 97 files / 109 total ZIP entries and no `.git` directory. This snapshot was used to read the entire project and refresh this handoff. The archive's source marker is **not** a substitute for checking the live `main` SHA on the next task. Do not ask the owner to provide this ZIP again.

## 0.2 Mandatory handoff maintenance after every task

`HANDOFF.md` is the persistent memory and operating manual for EMS. Every delivery—feature, bug fix, CSS, database, workflow, test-only or documentation-only—must update it in the same delta ZIP. Before closing a task, update all applicable items below:

- Source baseline: full `main` SHA used, parent/diff context when known, current application health marker, and whether the SHA was independently checked against the branch.
- Status: prepared vs uploaded vs applied vs deployed vs CI-green vs manually verified. These are separate states; never collapse them into “done”.
- Files: exact repository-relative paths, operation (create/update/delete), reason for each file, and important function/component/API/DB objects changed.
- Database: table/column/index/constraint/RLS/policy/grant/revoke changes; whether DDL is fresh-install and/or existing-database upgrade; migration idempotency and rollback/compatibility notes.
- Tests: exact commands, runtime versions, database/image versions, test file discovery, test outcomes/counts only when actually observed, and any command not run plus the reason.
- UI acceptance: affected screen, desktop/mobile, light/dark, interaction/focus/keyboard/touch/scroll/z-index checks and the actual verification status.
- Environment: new/removed environment-variable names and purpose only; never values, credentials, tokens or secret material.
- Decisions: owner decisions and deferred questions; distinguish owner instruction from implementation assumptions.
- Roadmap/issues: update the next action, issue status and acceptance criteria. Preserve stable known-issue numbers; mark a fix closed only with commit and evidence.
- Release operation: exact base SHA, manifest `requires_database`, archive member list, workflow run number/result, CI run number/result, deployment/health check and any owner-reported verification.

A future assistant must be able to read this handoff and public source to repeat tests and understand decisions without asking the owner to restate them. If a step cannot be reproduced from the repository or handoff, add the missing script, fixture, command, test or explanation before calling the task complete. Never record secrets or private patient/staff data to make reproduction easier.

## 1. AI Agent Execution Rules

1. **Start from actual current `main` HEAD.** Follow §0.1: `git ls-remote`/GitHub API, clone, codeload at an immutable SHA, then raw files and commit diffs. Do not stop after one failed endpoint. Never ask the owner for another repository ZIP, local Git operation or plugin merely because one retrieval path failed.
2. **Verify HEAD before editing.** Record the full 40-character `main` SHA, retrieve/inspect commits after the last status-log entry, and compare the current handoff's source SHA with branch history. The one-time `50fec357...` archive snapshot is historical recovery evidence, not an assumed future baseline.
3. Read every complete file being changed at current HEAD. Never reconstruct a whole source file from an earlier chat, memory, a generated delivery ZIP or a stale archive. Make the smallest targeted change.
4. Preserve existing working behaviour, screens, styling, workflows, APIs, routes and schema. Do not replace unrelated large files wholesale.
5. Keep all permissions and authorization changes server-side. The menu in `web/src/App.jsx` is a presentation filter, not an access-control boundary.
6. **Do not change the dispatch permission matrix during ordinary development work.** The owner explicitly deferred that work. Keep the issue visible and revisit before any real-data pilot or operational use.
7. Never place real patient/staff details, secrets, credentials or production data in the repository, tests, fixtures, screenshots, CI logs, issue reports or chat. Use invented data only.
8. Database DDL for an existing installation belongs in idempotent SQL inside `UPGRADE_SQL` in `backend/scripts/upgrade.js` (with the existing dispatch-upgrade import as appropriate). Do not add loose SQL files to the routine ZIP workflow. Follow all RLS/grant/append-only rules in §5.
9. Test backend database changes against disposable PostgreSQL/PostGIS. Backend integration tests are destructive; never point them at a database worth preserving.
10. Do not call a feature complete because a button is visible or a component parses. Use tests and real-browser checks for layout, interaction, focus, touch targets, scrolling and z-index when available.
11. Never claim a test/build was run if it was only inspected in code or reported by the owner. Record exact output/counts only when actually available.
12. Health build numbers are manually bumped for application runtime changes. Do not bump for documentation-only, test-only or CI-only updates.
13. Update `HANDOFF.md` in every delivery. Follow §0.2; record exact filenames, hashes, source SHA, migration behavior, commands, actual results, unrun checks, release receipt and next step. The next assistant must be able to continue without asking the owner for another repository ZIP or repeated context.
14. Do not say “all fixes” or “complete” when a release covers only one subset. List each owner requirement and map it to source files, tests and acceptance evidence.

## 2. Owner Workflow and Confirmed Decisions

The owner works exclusively through GitHub's web UI and does not use local Git. Give click-by-click instructions; do not make local Git commands part of the owner's workflow.

| Topic | Decision / constraint |
|---|---|
| November 8 rollback | Owner does not remember why it happened; cause is **unknown**. Do not invent or repeat a suspected explanation as fact. |
| Long-term data objective | EMS is intended eventually to support real patient and staff information. It is **not approved for real data today**. |
| Current data | Invented/demo data only until security, privacy, compliance, hosting and operational readiness is independently reviewed and the owner explicitly approves a real-data milestone. |
| Dispatch permission changes | Deferred while EMS is still in development. No final permission matrix has been approved. Do not change permissions now. |
| New Call window | Expand/restore and minimize-to-draft-tray controls are visible per owner report. Verify the full interaction and preservation of every draft field. |
| Appearance | Dark/Light selector is visible; preference remains browser-local per signed-in user. Owner reported that Team Users/Units/Vehicles/Places, OPS fields, Schedule date/time selection and map key remain difficult to read in Light mode. R17 CSS is present in the `50fec357...` source snapshot, but owner says the corrections are incomplete; keep R17 open until every surface passes browser QA. |
| Repository source access | Public `main` is the source of truth. Use §0.1 clone/API/codeload/raw fallback. Owner supplied `EMS-main.zip` once as a one-time full snapshot; never ask for another repository ZIP during normal work. |
| Persistent project memory | Every delivery must update root `HANDOFF.md` with source SHA, file-level changes, decisions, tests/commands/results, migrations, manual QA and next step per §0.2. |
| CI | The recorded EMS CI #12 passed on `dc74f1b`; no result for the newer `50fec357...` source snapshot is established. Re-check the latest Actions result before making any current CI claim. |
| Owner's delivery preference | Delta-only ZIP, no full-repository archive. Include root `HANDOFF.md` whenever changed. Workflow files are separate and edited directly in GitHub. |

## 3. Product State

EMS is a multi-tenant dispatch and operations application with a React/Vite frontend, Node/Express backend and PostgreSQL/PostGIS persistence. The deployed source snapshot exposes ten role-filtered screen destinations: Dispatch, OPS, Schedule, Field Unit, ePCR, QA/QI, Reports, Compliance, Team and Platform. EMS-0004 adds an Audit Trail destination for `compliance_officer` and `read_only_auditor` only, pending publication; this is an eleventh destination after that release is applied.

The backend includes route modules for authentication, platform administration, incidents/assignments/mutual aid, company administration, QA, inspections, facilities, schedules, fleet, reports, locations/geocoding, units, compliance, ePCR and audit. A route or screen existing in source is not proof that every workflow is finished or production-ready.

The New Call form supports address search and manual pickup/destination pinning. The server geocoder uses US Census and OpenStreetMap Nominatim; manual pinning remains necessary because no geocoder resolves every address. A manually dropped coordinate is the dispatcher's chosen point, not an independently verified postal address.

<details>
<summary>Concurrent HANDOFF edits retained — EMS-0002 (overlap 2)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0001 (overlap 3)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
The New Call desktop window has expand/restore controls and retains the existing minimize-to-draft-tray interaction. Settings → Appearance offers Dark and Light. Appearance preference is stored in browser `localStorage` per signed-in user; there is no account-backed preference API or cross-device synchronization. The current `50fec357...` source snapshot imports the supplemental `appearance_light_fixes.css` for missed inline-hex styling, date/time selections and map-key/Leaflet contrast. The owner reports this did not correct every affected surface; R17 remains open pending source-level corrections and real desktop/phone QA.

INCOMING RELEASE VERSION EMS-0001 (preserved)
The New Call desktop window has expand/restore controls and retains the existing minimize-to-draft-tray interaction. Settings → Appearance offers Dark and Light. Appearance preference is stored in browser `localStorage` per signed-in user; there is no account-backed preference API or cross-device synchronization. The prepared R17 delta uses the existing `appearance_light_fixes.css` import plus semantic palette tokens in Team, OPS and Schedule components, stronger date/time controls and selected states, Leaflet controls and an explicit map-key treatment including the white unsaved-call marker. The code changes are included in the combined release; real desktop/phone visual acceptance remains pending.

INCOMING RELEASE VERSION EMS-0002 (preserved)
The New Call desktop window has expand/restore controls and retains the existing minimize-to-draft-tray interaction. Settings → Appearance offers Dark and Light. Appearance preference is stored in browser `localStorage` per signed-in user; there is no account-backed preference API or cross-device synchronization. R17 semantic palette, Team/OPS/Schedule, date/time selected-state and map-key changes are published in EMS-0001. Real desktop/phone visual acceptance remains pending; do not close R17 on source publication or CI alone.

<details>
<summary>Concurrent HANDOFF edits retained — EMS-0004 (overlap 2)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0003 (overlap 2)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
COMMON BASE VERSION (for comparison)
The New Call desktop window has expand/restore controls and retains the existing minimize-to-draft-tray interaction. Settings → Appearance offers Dark and Light. Appearance preference is stored in browser `localStorage` per signed-in user; there is no account-backed preference API or cross-device synchronization. The prepared R17 delta uses the existing `appearance_light_fixes.css` import plus semantic palette tokens in Team, OPS and Schedule components, stronger date/time controls and selected states, Leaflet controls and an explicit map-key treatment including the white unsaved-call marker. The code changes are included in the combined release; real desktop/phone visual acceptance remains pending.
&amp;lt;/pre&amp;gt;
&amp;lt;/details&amp;gt;

&amp;lt;details&amp;gt;
&amp;lt;summary&amp;gt;Concurrent HANDOFF edits retained — EMS-0002 (overlap 3)&amp;lt;/summary&amp;gt;

&amp;lt;pre&amp;gt;
CURRENT MAIN VERSION (preserved)
COMMON BASE VERSION (for comparison)
The New Call desktop window has expand/restore controls and retains the existing minimize-to-draft-tray interaction. Settings → Appearance offers Dark and Light. Appearance preference is stored in browser `localStorage` per signed-in user; there is no account-backed preference API or cross-device synchronization. R17 adds a supplemental Light-mode stylesheet for missed inline-hex styling, date/time selections and map-key/Leaflet contrast; actual browser QA remains pending.
&amp;amp;lt;/pre&amp;amp;gt;
&amp;amp;lt;/details&amp;amp;gt;

&amp;amp;lt;details&amp;amp;gt;
&amp;amp;lt;summary&amp;amp;gt;Concurrent HANDOFF edits retained — EMS-0001 (overlap 4)&amp;amp;lt;/summary&amp;amp;gt;

&amp;amp;lt;pre&amp;amp;gt;
CURRENT MAIN VERSION (preserved)
The source health marker was 14 at application-source baseline `9c2d989`. R6 Phase 1 added `X-Server-Time`, the Dispatch freshness/connection indicator and duplicate-write protection; it was applied at `dc74f1b` and the source marker is now 15. R17&amp;amp;amp;#x27;s supplemental CSS import/file is present in source snapshot `50fec357...` and does not change the marker. No post-`50fec357` CI result is established in this handoff.

INCOMING RELEASE VERSION EMS-0001 (preserved)
The source health marker was 14 at application-source baseline `9c2d989`. R6 Phase 1 added `X-Server-Time`, the Dispatch freshness/connection indicator and duplicate-write protection; it was applied at `dc74f1b` and the source marker became 15. The prepared R17/R18 delta changes backend runtime behavior and the database schema and raises the expected marker to 16. No post-delta GitHub CI or production deployment result is established in this handoff.

INCOMING RELEASE VERSION EMS-0002 (preserved)
The source health marker was 14 at application-source baseline `9c2d989`. R6 Phase 1 added `X-Server-Time`, the Dispatch freshness/connection indicator and duplicate-write protection; it was applied at `dc74f1b` and the source marker became 15. EMS-0001 published R17/R18 and raised the source health marker to 16. The post-update backend CI run failed; EMS-0002 fixes the SQL parameter typing and test-fixture issues and raises the marker to 17. No production operational approval is implied.

INCOMING RELEASE VERSION EMS-0003 (preserved)
The source health marker was 14 at application-source baseline `9c2d989`. R6 Phase 1 added `X-Server-Time`, the Dispatch freshness/connection indicator and duplicate-write protection; it was applied at `dc74f1b` and the source marker became 15. EMS-0001 published R17/R18 and raised the marker to 16. EMS-0002 corrected the nullable PostgreSQL parameter typing and R18 backend test fixtures and raised the marker to 17; the owner reported that release worked, but did not provide the exact successful run/commit identifiers. EMS-0003 adds event-ledger-based reporting and per-call timeline views and raises the marker to 18. No production operational approval is implied.

INCOMING RELEASE VERSION EMS-0004 (preserved)
The source health marker was 14 at application-source baseline `9c2d989`. R6 Phase 1 added `X-Server-Time`, the Dispatch freshness/connection indicator and duplicate-write protection; it was applied at `dc74f1b` and the source marker became 15. EMS-0001 published R17/R18 and raised the marker to 16. EMS-0002 corrected the nullable PostgreSQL parameter typing and R18 backend test fixtures and raised the marker to 17; the owner reported that release worked, but did not provide the exact successful run/commit identifiers. EMS-0003 adds event-ledger-based reporting and per-call timeline views and raises the marker to 18. During R8 review, the `--ems-*` semantic tokens used by the R7 Reports console were found not to be defined in the appearance stylesheets; EMS-0004 defines the shared dark/light palette so Reports and Audit receive real values. EMS-0004 is frontend-only and does not change the health marker. No production operational approval is implied.

COMMON BASE VERSION (for comparison)
The source health marker was 14 at application-source baseline `9c2d989`. R6 Phase 1 added `X-Server-Time`, the Dispatch freshness/connection indicator and duplicate-write protection; it was applied at `dc74f1b` and the source marker became 15. EMS-0001 published R17/R18 and raised the marker to 16. EMS-0002 corrected the nullable PostgreSQL parameter typing and R18 backend test fixtures and raised the marker to 17; the owner reported that release worked, but did not provide the exact successful run/commit identifiers. EMS-0003 adds event-ledger-based reporting and per-call timeline views and raises the marker to 18. No production operational approval is implied.
</pre>
</details>

COMMON BASE VERSION (for comparison)
The source health marker was 14 at application-source baseline `9c2d989`. R6 Phase 1 added `X-Server-Time`, the Dispatch freshness/connection indicator and duplicate-write protection; it was applied at `dc74f1b` and the source marker became 15. EMS-0001 published R17/R18 and raised the source health marker to 16. The post-update backend CI run failed; EMS-0002 fixes the SQL parameter typing and test-fixture issues and raises the marker to 17. No production operational approval is implied.
</pre>
</details>

COMMON BASE VERSION (for comparison)
The source health marker was 14 at application-source baseline `9c2d989`. R6 Phase 1 added `X-Server-Time`, the Dispatch freshness/connection indicator and duplicate-write protection; it was applied at `dc74f1b` and the source marker became 15. The prepared R17/R18 delta changes backend runtime behavior and the database schema and raises the expected marker to 16. No post-delta GitHub CI or production deployment result is established in this handoff.
</pre>
</details>

COMMON BASE VERSION (for comparison)
The source health marker was 14 at application-source baseline `9c2d989`. R6 Phase 1 added `X-Server-Time`, the Dispatch freshness/connection indicator and duplicate-write protection; it was applied at `dc74f1b` and the source marker is now 15. The current R17 Light-mode follow-up is CSS-only and does not change the marker.
</pre>
</details>

## 4. Delivery Pipeline and Runbooks

### 4.0 Full release audit (2026-12-06) and Protocol-v3 transition

The audit report is `docs/EMS_RELEASE_AUDIT_2026-12-06.md`. The exact EMS-0001 through EMS-0004 manifests and payload hashes were mechanically inspected. R7 (EMS-0003) targets match the EMS-0002 source payload chain; R8 (EMS-0004) target bases match the intended R7 HANDOFF/release state and post-EMS-0001 appearance stylesheets. R8's manifest requires `previous_sequence: 3` and HANDOFF base revision 3; owner says R8 unzipped. Under the v2.2 registry validator this is consistent with R7 being published first. This does **not** show either R7 or R8 CI passed. The user reports both attempts failed CI; their actual run logs and run IDs were not provided, so no application-code root cause is asserted.

The source files and CI/test definitions remain the authority. EMS-0005 contains no runtime code/DDL. It updates this handoff, README, DEPLOYMENT, `.gitignore` (explicitly permits versioned `uploads/*.zip` despite the global `*.zip` ignore), creates `uploads/README.md` and a dated audit report, and advances the project release registry to sequence 5 / HANDOFF revision 5 through `project_registry.mode=merge_current`. It declares `requires_database: false`.

**Protocol v3 updater is installed** at `.github/workflows/update-and-setup.yml`; it reads schema-v3 packages directly from `uploads/`. Before EMS-0007 can be applied, the legacy `.github/workflows/uploads-intake.yml` schema-v2 bridge must be removed because it also listens for `uploads/*.zip`, stages root `ems-update.zip`, and dispatches the legacy updater. The mistakenly uploaded `uploads/EMS-Protocol-v3-Workflow-Repair-Kit.zip` is a workflow-installation kit, not an EMS application release; v3 correctly rejects it because it lacks the root schema-v3 `.ems-update-manifest.json`. Both are pre-release cleanup actions; after they are completed, Protocol v3 is the sole inbox processor.

Protocol v3 resolves live `main` at runtime, logs the exact branch SHA and archive SHA-256, retains the uploaded source package and any failure diagnostics as 90-day Actions artifacts, validates release sequence/identity/HANDOFF and per-file hashes, stages candidate source, and runs all backend/PostGIS tests plus web tests/production build **before** production migration/source publication. Candidate tests/build run with `actions/checkout` credentials not persisted; the write token is injected only into the final trusted publish step. The updater checks that remote `main` still matches the recorded preflight HEAD before production migration and again before source publication. It performs a production upgrade only when the validated manifest says `requires_database: true`; source is published only after preflight and required database/bootstrap steps succeed. On success it removes the pending ZIP from the current inbox tree and writes `uploads/processed/EMS-####.json`; on failure the ZIP remains in `uploads/` for review/retry. Push events caused only by removing an applied/failed ZIP are ignored as non-release events; only added/modified/renamed direct `uploads/*.zip` files are eligible packages.

`ci.yml` ignores `uploads/**` on push/PR. EMS-0007 adds a `publication_gate` to `workflow_run`: it checks that the successful updater run is an ancestor of current `main` and that a new `uploads/processed/EMS-####.json` receipt exists after that run’s head SHA. Only then do the backend/PostGIS and web tests/build jobs start. A successful no-op caused by deleting a failed or applied ZIP does not start CI. Existing direct push/PR/manual CI events remain enabled, and backend/web failure artifacts retain logs for 90 days.

Public Git caveat: committing `uploads/*.zip` to this public repository makes the archive accessible in Git history even after the updater deletes it from the latest tree. These packages must remain code/tests/docs only. If a package ever needs confidentiality, use a private artifact/release channel instead.

### 4.1 Historical Protocol-v2 workflow and EMS-0001 through EMS-0004 (reference only)

**Historical runbook:** the numbered steps in this section describe the old root-level `ems-update.zip` process used for EMS-0001 through EMS-0004. They are retained to explain past releases and failure history; do not use them for releases after the one-time EMS-0005 bootstrap. The current transition checklist is §4.8.

The historical R5 schema-v1 workflow was installed at `c5a9796`. Protocol v2.1 was installed before EMS-0001; protocol v2.2 was installed as a separate companion before EMS-0002 and the owner reports that EMS-0002 worked. The v2.2 workflow resolves live `main` at run time, protects each application source target with exact SHA-256, three-way merges HANDOFF with conflict-preserving reconciliation, and merges `.ems-project.json` from its current checked-out state. Do not include `.github/workflows/*` inside routine ZIPs.

The first R5 archive was uploaded in `028e374` and correctly rejected because its base `463ee77` predated R4’s `847cad8` handoff update. The corrected archive used `c5a9796` as its base and was successfully applied in commit `edd75fd` (parent `a6eeefe`). The owner confirms Update and set up completed and EMS CI passed. The owner deliberately left database setup unchecked because the archive declared `requires_database: false`; therefore this confirms the archive/source/CI path, not a live database-upgrade exercise.

<details>
<summary>Concurrent HANDOFF edits retained — EMS-0003 (overlap 3)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0001 (overlap 5)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
1. The installed `.github/workflows/update-and-setup.yml` consumes exactly one root archive named `ems-update.zip`; never leave multiple `ems-update*.zip` files at the repository root.
2. R6 Phase 1 was applied in `dc74f1b60f938eb10756f62cf91b4b588fbff18c`; Update and set up #28 succeeded and EMS CI #12 passed. The current source snapshot `50fec357067d6039f3c67beef1a54782f7abdbcf` already contains `web/src/main.jsx` importing `web/src/appearance_light_fixes.css`; do not recreate that CSS as a new file or assume it fixes all reported surfaces. The documentation-only handoff update delivered from this snapshot contains `.ems-update-manifest.json` and `HANDOFF.md` (update) only, with `base_commit` set to the full `50fec357...` SHA and `requires_database: false` (no DDL).

INCOMING RELEASE VERSION EMS-0001 (preserved)
1. The historical schema-v1 and replacement schema-v2 workflows both consume exactly one root archive named `ems-update.zip`; never leave multiple `ems-update*.zip` files at the repository root.
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0002 (overlap 4)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
2. R6 Phase 1 was applied in `dc74f1b60f938eb10756f62cf91b4b588fbff18c`; Update and set up #28 succeeded and EMS CI #12 passed. The one-time source snapshot `50fec357067d6039f3c67beef1a54782f7abdbcf` already contains `web/src/main.jsx` importing `web/src/appearance_light_fixes.css`; do not recreate the CSS file/import or treat its earlier presence as a completed Light-mode correction. The combined R17/R18 source delta prepared from this snapshot contains 14 application/test source updates (the backend health marker 15 → 16 is within `backend/server.js`), updated root `HANDOFF.md`, and the new `.ems-project.json` registry: 16 repository paths total. The v2 archive also carries `.ems-update-manifest.json` and `.ems-handoff-base.md` as two control members that are not copied into the repository. Its manifest base is the full `50fec357...` SHA and `requires_database: true` because `crew_members.can_drive` is added in `UPGRADE_SQL`. Do not use the earlier handoff-only or CSS-only `ems-update.zip`; this combined archive supersedes both.

COMMON BASE VERSION (for comparison)
1. The installed `.github/workflows/update-and-setup.yml` consumes exactly one root archive named `ems-update.zip`; never leave multiple `ems-update*.zip` files at the repository root.
2. R6 Phase 1 was applied in `dc74f1b60f938eb10756f62cf91b4b588fbff18c`; Update and set up #28 succeeded and EMS CI #12 passed. The R17 Light-mode follow-up in this delivery is based on full commit `dc74f1b60f938eb10756f62cf91b4b588fbff18c` and contains `.ems-update-manifest.json`, `HANDOFF.md` (update), `web/src/main.jsx` (update), and `web/src/appearance_light_fixes.css` (create). It declares `requires_database: false` because it contains only client-side styling and no schema changes.
&amp;lt;/pre&amp;gt;
&amp;lt;/details&amp;gt;

INCOMING RELEASE VERSION EMS-0002 (preserved)
2. R6 Phase 1 was applied in `dc74f1b60f938eb10756f62cf91b4b588fbff18c`; EMS CI #12 passed. EMS-0001 subsequently published the combined R17/R18 changes and the `crew_members.can_drive` migration at source commit `a960272ffc316bddb526da90ece57e8db0dd4938`. The backend CI run on that commit was red (92 tests, 83 passed, 9 failed). EMS-0002 updates `backend/backend_routes_admin.js`, `backend/server.js`, `backend/tests/auth-admin.test.js`, and root `HANDOFF.md`; `.ems-project.json` is supplied as a runtime-merge signal, not a replacement registry. The archive carries `.ems-update-manifest.json` and `.ems-handoff-base.md` as control members. No schema change is included; `requires_database: false`.

COMMON BASE VERSION (for comparison)
2. R6 Phase 1 was applied in `dc74f1b60f938eb10756f62cf91b4b588fbff18c`; Update and set up #28 succeeded and EMS CI #12 passed. The one-time source snapshot `50fec357067d6039f3c67beef1a54782f7abdbcf` already contains `web/src/main.jsx` importing `web/src/appearance_light_fixes.css`; do not recreate the CSS file/import or treat its earlier presence as a completed Light-mode correction. The combined R17/R18 source delta prepared from this snapshot contains 14 application/test source updates (the backend health marker 15 → 16 is within `backend/server.js`), updated root `HANDOFF.md`, and the new `.ems-project.json` registry: 16 repository paths total. The v2 archive also carries `.ems-update-manifest.json` and `.ems-handoff-base.md` as two control members that are not copied into the repository. Its manifest base is the full `50fec357...` SHA and `requires_database: true` because `crew_members.can_drive` is added in `UPGRADE_SQL`. Do not use the earlier handoff-only or CSS-only `ems-update.zip`; this combined archive supersedes both.
&lt;/pre&gt;
&lt;/details&gt;
3. The manifest contract declares `schema_version`, the exact 40-character `base_commit`, `requires_database` (`true`/`false`), `files` entries (`create`/`update`) and explicit `deletions` entries.
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0002 (overlap 5)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
&amp;lt;details&amp;gt;
&amp;lt;summary&amp;gt;Concurrent HANDOFF edits retained — EMS-0001 (overlap 6)&amp;lt;/summary&amp;gt;

&amp;lt;pre&amp;gt;
CURRENT MAIN VERSION (preserved)
4. The workflow validates the archive CRC, size limits, exact member list, safe paths, no symlinks, manifest format, base-commit ancestry, path preconditions and stale-file conflicts before changing its checkout. It rejects multiple archives, missing archives, unlisted files and protected paths.
5. It stages files/deletions only in the runner workspace. If a manifest says `requires_database: true`, the workflow refuses to run with database setup disabled. The current handoff-only archive contains no DDL and correctly declares `false`; any future feature with schema changes must declare `true`.

INCOMING RELEASE VERSION EMS-0001 (preserved)
4. Once the protocol-v2 companion is installed, it validates the archive CRC, size limits, exact member list (including the embedded HANDOFF base), safe paths, no symlinks, manifest format, project/release identity, per-file SHA-256 preconditions and HANDOFF three-way merge before changing its checkout. It rejects multiple archives, missing archives, unlisted files and changed source targets; overlapping HANDOFF passages are retained in labeled comparison blocks.
5. It stages files/deletions only in the runner workspace. If a manifest says `requires_database: true`, the workflow refuses to run with database setup disabled. The current combined R17/R18 archive adds `crew_members.can_drive` and correctly declares `true`; keep database setup enabled for this release. Routine no-DDL documentation/CSS deltas may declare `false`.

COMMON BASE VERSION (for comparison)
4. The workflow validates the archive CRC, size limits, exact member list, safe paths, no symlinks, manifest format, base-commit ancestry, path preconditions and stale-file conflicts before changing its checkout. It rejects multiple archives, missing archives, unlisted files and protected paths.
5. It stages files/deletions only in the runner workspace. If a manifest says `requires_database: true`, the workflow refuses to run with database setup disabled. This R17 archive contains no DDL and correctly declares `false`.
&amp;lt;/pre&amp;gt;
&amp;lt;/details&amp;gt;

INCOMING RELEASE VERSION EMS-0002 (preserved)
4. The installed protocol-v2.1 workflow validates archive CRC/size, exact members, safe paths, project/release identity, source-target hashes and the embedded HANDOFF merge. The v2.2 companion adds `project_registry.mode=merge_current`: the current registry is read from the checked-out branch, validated against the current HANDOFF marker, copied in memory, and advanced to the next release only after all release identity/revision checks pass. Only `.ems-project.json` is exempt from a prepared base hash because its timestamps are runtime-generated; every application source target remains protected by exact SHA-256.
5. It stages files/deletions only in the runner workspace. If a manifest says `requires_database: true`, the workflow refuses to run with database setup disabled. EMS-0001 declared `true` and was successfully applied before the CI run on `a960272`. EMS-0002 is a no-DDL code/test correction and declares `false`; database setup may remain unchecked.

COMMON BASE VERSION (for comparison)
4. Once the protocol-v2 companion is installed, it validates the archive CRC, size limits, exact member list (including the embedded HANDOFF base), safe paths, no symlinks, manifest format, project/release identity, per-file SHA-256 preconditions and HANDOFF three-way merge before changing its checkout. It rejects multiple archives, missing archives, unlisted files and changed source targets; overlapping HANDOFF passages are retained in labeled comparison blocks.
5. It stages files/deletions only in the runner workspace. If a manifest says `requires_database: true`, the workflow refuses to run with database setup disabled. The current combined R17/R18 archive adds `crew_members.can_drive` and correctly declares `true`; keep database setup enabled for this release. Routine no-DDL documentation/CSS deltas may declare `false`.
&lt;/pre&gt;
&lt;/details&gt;
6. If database setup is explicitly enabled for another release, the workflow classifies the schema as `fresh`, `ready` or `partial`. It runs ordered base migrations only for a fresh database, verifies expected schema sentinels and `ems_app_runtime`, stops on partial schemas, then runs `node scripts/run_upgrade.js` in one transaction.
7. Company-owner reset and platform-admin reset are separate, explicit opt-ins and both default off. Only after database/selected bootstrap work succeeds does the workflow commit and push the validated source changes (and remove the archive) to `main`.

INCOMING RELEASE VERSION EMS-0003 (preserved)
1. The installed protocol-v2.2 workflow consumes exactly one root archive named `ems-update.zip`; never leave multiple `ems-update*.zip` files at the repository root.
2. R6 Phase 1 was applied in `dc74f1b60f938eb10756f62cf91b4b588fbff18c`; EMS CI #12 passed. EMS-0001 published the combined R17/R18 changes and `crew_members.can_drive` migration at `a960272ffc316bddb526da90ece57e8db0dd4938`. EMS-0002 then corrected the nullable-parameter SQL error and R18 test fixtures; the owner reports it worked, but exact published commit/run details were not supplied. EMS-0003 implements R7 from the EMS-0002 source target state and uses `base_commit` for provenance only; the installed updater resolves current `main` at run time and verifies each changed source file by exact SHA-256.
3. The schema-v2 manifest declares project identity, `base_commit` provenance, release ID/sequence, HANDOFF base/revision/hash/merge strategy, `requires_database`, exact `files` entries (operation + payload SHA-256 + source base SHA-256 for ordinary updates), and explicit deletions. The archive contains `.ems-update-manifest.json` and the exact base handoff member `.ems-handoff-base.md`; these are control members, not repository files.
4. Protocol v2.2 validates archive CRC/size, exact members, safe paths, project/release identity, payload hashes, current `.ems-project.json`, source-target base hashes and the embedded HANDOFF merge. Overlapping HANDOFF edits are retained in labeled collapsible comparisons; changed application source targets still reject before writes. The registry uses `project_registry.mode=merge_current`, preserving runtime timestamps while advancing release/HANDOFF counters.
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0004 (overlap 3)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
5. EMS-0003 contains no DDL and declares `requires_database: false`; database setup should remain unchecked for this release. EMS-0001 previously applied the `can_drive` migration before source publication. Do not rerun an old migration just because a later release uses the same project registry.
6. When a future manifest says `requires_database: true`, enable database setup. The workflow classifies the schema as `fresh`, `ready` or `partial`; it runs ordered base migrations only for a fresh database, verifies expected schema sentinels and `ems_app_runtime`, stops on partial schemas, then runs `node scripts/run_upgrade.js` transactionally.
7. Company-owner reset and platform-admin reset are separate, explicit opt-ins and both default off. Only after database/selected bootstrap work succeeds does the workflow commit and push validated source changes (and remove the archive) to `main`.

COMMON BASE VERSION (for comparison)
1. The historical schema-v1 and replacement schema-v2 workflows both consume exactly one root archive named `ems-update.zip`; never leave multiple `ems-update*.zip` files at the repository root.
2. R6 Phase 1 was applied in `dc74f1b60f938eb10756f62cf91b4b588fbff18c`; EMS CI #12 passed. EMS-0001 subsequently published the combined R17/R18 changes and the `crew_members.can_drive` migration at source commit `a960272ffc316bddb526da90ece57e8db0dd4938`. The backend CI run on that commit was red (92 tests, 83 passed, 9 failed). EMS-0002 updates `backend/backend_routes_admin.js`, `backend/server.js`, `backend/tests/auth-admin.test.js`, and root `HANDOFF.md`; `.ems-project.json` is supplied as a runtime-merge signal, not a replacement registry. The archive carries `.ems-update-manifest.json` and `.ems-handoff-base.md` as control members. No schema change is included; `requires_database: false`.
3. The manifest contract declares `schema_version`, the exact 40-character `base_commit`, `requires_database` (`true`/`false`), `files` entries (`create`/`update`) and explicit `deletions` entries.
4. The installed protocol-v2.1 workflow validates archive CRC/size, exact members, safe paths, project/release identity, source-target hashes and the embedded HANDOFF merge. The v2.2 companion adds `project_registry.mode=merge_current`: the current registry is read from the checked-out branch, validated against the current HANDOFF marker, copied in memory, and advanced to the next release only after all release identity/revision checks pass. Only `.ems-project.json` is exempt from a prepared base hash because its timestamps are runtime-generated; every application source target remains protected by exact SHA-256.
5. It stages files/deletions only in the runner workspace. If a manifest says `requires_database: true`, the workflow refuses to run with database setup disabled. EMS-0001 declared `true` and was successfully applied before the CI run on `a960272`. EMS-0002 is a no-DDL code/test correction and declares `false`; database setup may remain unchecked.
6. If database setup is explicitly enabled for another release, the workflow classifies the schema as `fresh`, `ready` or `partial`. It runs ordered base migrations only for a fresh database, verifies expected schema sentinels and `ems_app_runtime`, stops on partial schemas, then runs `node scripts/run_upgrade.js` in one transaction.
7. Company-owner reset and platform-admin reset are separate, explicit opt-ins and both default off. Only after database/selected bootstrap work succeeds does the workflow commit and push the validated source changes (and remove the archive) to `main`.
&lt;/pre&gt;
&lt;/details&gt;
8. Vercel then sees the source push. A successful Update and set up run triggers `.github/workflows/ci.yml` through `workflow_run`.

INCOMING RELEASE VERSION EMS-0004 (preserved)
5. EMS-0003 contains no DDL and declares `requires_database: false`; database setup should remain unchecked for that release. EMS-0001 previously applied the `can_drive` migration before source publication. Do not rerun an old migration just because a later release uses the same project registry.
6. EMS-0004 R8 contains no backend code or DDL and declares `requires_database: false`. It is release sequence 4 / HANDOFF revision 4 and requires EMS-0003 to have been applied first so the registry is sequence 3 / revision 3. If EMS-0003 is not yet applied, apply and CI-verify EMS-0003 before uploading EMS-0004.
7. When a future manifest says `requires_database: true`, enable database setup. The workflow classifies the schema as `fresh`, `ready` or `partial`; it runs ordered base migrations only for a fresh database, verifies expected schema sentinels and `ems_app_runtime`, stops on partial schemas, then runs `node scripts/run_upgrade.js` transactionally.
8. Company-owner reset and platform-admin reset are separate, explicit opt-ins and both default off. Only after database/selected bootstrap work succeeds does the workflow commit and push validated source changes (and remove the archive) to `main`.
9. Vercel then sees the source push. A successful Update and set up run triggers `.github/workflows/ci.yml` through `workflow_run`.

<details>
<summary>Concurrent HANDOFF edits retained — EMS-0005 (overlap 2)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
COMMON BASE VERSION (for comparison)
5. EMS-0003 contains no DDL and declares `requires_database: false`; database setup should remain unchecked for this release. EMS-0001 previously applied the `can_drive` migration before source publication. Do not rerun an old migration just because a later release uses the same project registry.
6. When a future manifest says `requires_database: true`, enable database setup. The workflow classifies the schema as `fresh`, `ready` or `partial`; it runs ordered base migrations only for a fresh database, verifies expected schema sentinels and `ems_app_runtime`, stops on partial schemas, then runs `node scripts/run_upgrade.js` transactionally.
7. Company-owner reset and platform-admin reset are separate, explicit opt-ins and both default off. Only after database/selected bootstrap work succeeds does the workflow commit and push validated source changes (and remove the archive) to `main`.
8. Vercel then sees the source push. A successful Update and set up run triggers `.github/workflows/ci.yml` through `workflow_run`.
&lt;/pre&gt;
&lt;/details&gt;

### 4.2 Routine owner instructions

INCOMING RELEASE VERSION EMS-0005 (preserved)
### 4.2 Historical owner instructions for EMS-0003/R7 and EMS-0004/R8 (superseded)

**Historical only:** the root-level archive and manual Run workflow steps below were used for EMS-0003 and EMS-0004. They are not the future release procedure. The one-time EMS-0005 transition and Protocol-v3 instructions are in §4.8; normal releases after v3 installation use `uploads/` and start automatically on commit.

COMMON BASE VERSION (for comparison)
### 4.2 Routine owner instructions
</pre>
</details>

**Protocol v2 installation history:** schema-v1 was replaced by v2.1 before EMS-0001. Protocol v2.2 was installed separately before EMS-0002 and the owner reports EMS-0002 worked. Do not edit `.github/workflows/update-and-setup.yml` for routine EMS-0003+ releases; only replace it when the update protocol itself changes. Workflow files never belong inside `ems-update.zip`.

If HANDOFF was committed separately, leave it in place. Protocol v2.2 resolves the live `main` HEAD, validates the current registry/marker pair, and three-way merges HANDOFF. Do not delete or roll back HANDOFF or `.ems-project.json` to work around a merge/hash error.

1. Upload the supplied archive as exactly one root-level file named `ems-update.zip`. Do not put it inside `uploads/`, do not leave `ems-update (1).zip` alongside it, and replace rather than duplicate any pending root archive.
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0004 (overlap 4)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0003 (overlap 4)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
&amp;lt;details&amp;gt;
&amp;lt;summary&amp;gt;Concurrent HANDOFF edits retained — EMS-0002 (overlap 6)&amp;lt;/summary&amp;gt;

&amp;lt;pre&amp;gt;
CURRENT MAIN VERSION (preserved)
&amp;amp;lt;details&amp;amp;gt;
&amp;amp;lt;summary&amp;amp;gt;Concurrent HANDOFF edits retained — EMS-0001 (overlap 7)&amp;amp;lt;/summary&amp;amp;gt;

&amp;amp;lt;pre&amp;amp;gt;
CURRENT MAIN VERSION (preserved)
2. Commit the upload to `main`. This handoff-only archive is based on `50fec357067d6039f3c67beef1a54782f7abdbcf`; only `HANDOFF.md` is an update target, and it must not have changed after that base. The full base SHA must exist in `main` history and be an ancestor of current `HEAD`. If `main` has advanced and `HANDOFF.md` changed since the base, rebuild from the new live `main` rather than forcing this archive.

INCOMING RELEASE VERSION EMS-0001 (preserved)
2. Commit the upload to `main`. This combined R17/R18 archive is based on source marker `50fec357067d6039f3c67beef1a54782f7abdbcf`. After the one-time companion installation, the protocol-v2 workflow resolves full current `main` HEAD at run time. `base_commit` is provenance only; source files are protected by exact base/current SHA-256 checks, while `HANDOFF.md` uses the embedded base snapshot and three-way merge. An unrelated commit or handoff-only update does not invalidate unchanged source targets. If an actual source target hash differs, preserve the current branch and rebuild only that affected source delta. Overlapping HANDOFF edits are preserved side-by-side for review; they do not block source publication.

COMMON BASE VERSION (for comparison)
2. Commit the upload to `main`. The manifest base is `dc74f1b60f938eb10756f62cf91b4b588fbff18c`; the updated targets (`HANDOFF.md`, `web/src/main.jsx`) must remain unchanged since that base, and `web/src/appearance_light_fixes.css` must still be absent.
&amp;amp;lt;/pre&amp;amp;gt;
&amp;amp;lt;/details&amp;amp;gt;

INCOMING RELEASE VERSION EMS-0002 (preserved)
2. Commit the upload to `main`. EMS-0002 provenance/base is the full CI-observed source SHA `a960272ffc316bddb526da90ece57e8db0dd4938`. Protocol v2.2 resolves live `main` at run time; `base_commit` is provenance, not a whole-tree lock. Application source targets are protected by exact per-file SHA-256, HANDOFF is three-way merged, and `.ems-project.json` is merged from the current registry rather than relying on a timestamp-sensitive base hash. A changed application source target still rejects safely; do not weaken that protection.

COMMON BASE VERSION (for comparison)
2. Commit the upload to `main`. This combined R17/R18 archive is based on source marker `50fec357067d6039f3c67beef1a54782f7abdbcf`. After the one-time companion installation, the protocol-v2 workflow resolves full current `main` HEAD at run time. `base_commit` is provenance only; source files are protected by exact base/current SHA-256 checks, while `HANDOFF.md` uses the embedded base snapshot and three-way merge. An unrelated commit or handoff-only update does not invalidate unchanged source targets. If an actual source target hash differs, preserve the current branch and rebuild only that affected source delta. Overlapping HANDOFF edits are preserved side-by-side for review; they do not block source publication.
&amp;lt;/pre&amp;gt;
&amp;lt;/details&amp;gt;

INCOMING RELEASE VERSION EMS-0003 (preserved)
2. Commit the upload to `main`. EMS-0003 uses the full source provenance SHA `a960272ffc316bddb526da90ece57e8db0dd4938`; it is not a whole-tree lock or a claim about current `main`. Protocol v2.2 resolves live `main` at run time. Application source targets are protected by exact per-file SHA-256, HANDOFF is three-way merged from its embedded base, and `.ems-project.json` is merged from the current registry. A changed application source target still rejects safely; do not weaken that protection.

COMMON BASE VERSION (for comparison)
2. Commit the upload to `main`. EMS-0002 provenance/base is the full CI-observed source SHA `a960272ffc316bddb526da90ece57e8db0dd4938`. Protocol v2.2 resolves live `main` at run time; `base_commit` is provenance, not a whole-tree lock. Application source targets are protected by exact per-file SHA-256, HANDOFF is three-way merged, and `.ems-project.json` is merged from the current registry rather than relying on a timestamp-sensitive base hash. A changed application source target still rejects safely; do not weaken that protection.
&lt;/pre&gt;
&lt;/details&gt;

INCOMING RELEASE VERSION EMS-0004 (preserved)
2. Commit the upload to `main`. EMS-0003 uses the full source provenance SHA `a960272ffc316bddb526da90ece57e8db0dd4938`; EMS-0004 retains that provenance for unchanged base files. It is not a whole-tree lock or a claim about current `main`. Protocol v2.2 resolves live `main` at run time. Application source targets are protected by exact per-file SHA-256, HANDOFF is three-way merged from its embedded base, and `.ems-project.json` is merged from the current registry. A changed application source target still rejects safely; do not weaken that protection.

COMMON BASE VERSION (for comparison)
2. Commit the upload to `main`. EMS-0003 uses the full source provenance SHA `a960272ffc316bddb526da90ece57e8db0dd4938`; it is not a whole-tree lock or a claim about current `main`. Protocol v2.2 resolves live `main` at run time. Application source targets are protected by exact per-file SHA-256, HANDOFF is three-way merged from its embedded base, and `.ems-project.json` is merged from the current registry. A changed application source target still rejects safely; do not weaken that protection.
</pre>
</details>
3. Open **Actions → Update and set up → Run workflow** on `main`.
4. Leave **Apply the validated root ems-update.zip** enabled. For EMS-0003 and EMS-0004, leave **Set up / upgrade the database before publishing source OFF** because both manifests declare `requires_database: false` and add no DDL. For a later release whose manifest declares `true`, turn database setup ON; never override the manifest requirement.
5. Leave **Create / reset the company owner login** OFF. Leave **Create / reset the platform administrator** OFF.
6. Confirm the Update and set up run succeeds, then confirm the post-update **EMS CI** run is green (backend/PostGIS tests, web tests and production build). Inspect the actual Actions logs and record the run numbers/SHA in this file.
7. After EMS-0003 is applied, check `/api/health` reports build **18**. Inspect Reports in both Light and Dark modes on desktop and phone. Open a synthetic call timeline; confirm intervals, unit labels and event chronology, and verify no patient/address/narrative details are returned. After EMS-0004, inspect the Audit Trail with compliance and read-only-auditor accounts; verify log filters, pagination, chain status, and no PHI/value payload exposure. Retain the R17 Team/OPS/Schedule/map contrast and R18 Field Personnel/driver eligibility acceptance checks in §9.8. Real-browser and real-database checks are required; source parsing or a green build alone does not prove them.

If **Apply update** is disabled, the workflow expects no `ems-update*.zip` archive at the repository root. Remove any pending archive through GitHub's web UI before using database-only mode. If a future manifest says the update requires a database step, do not disable it.

### 4.3 CI workflow — R3 complete

`.github/workflows/ci.yml` includes:

- `push` to `main`, `pull_request`, `workflow_dispatch`, and `workflow_run` after successful **Update and set up** completion;
- `paths-ignore` for `ems-update*.zip` and `.github/workflows/ci.yml` on push/PR so ZIP-only uploads and workflow-file-only edits do not test stale source;
- backend job with PostgreSQL 16 + PostGIS, Node 26, `npm ci`, `TEST_DATABASE_URL` and `npm test`;
- web job with Node 26, `npm ci`, `npm test` and `npm run build`.

`backend/package.json` now uses `node --test --test-concurrency=1 --test-timeout=120000 tests/*.test.js`. Shell expansion supplies explicit test files; do not replace this with the `tests/` directory itself. `web/vite.config.js` passes `--no-webstorage` to fork workers only on Node >=25 so jsdom can provide its browser storage globals. Node 22/24 receive no flag.

The last recorded successful result is EMS CI #12 on `dc74f1b` (backend/PostGIS and web test/build jobs green). It does not prove that source snapshot `50fec357...` passed CI. Do not invent test counts or say a newer run passed without inspecting its actual Actions result.

### 4.4 Workflow file and update-manifest delivery (Protocol-v2 bootstrap / Protocol-v3 releases)

The updater workflow at `.github/workflows/update-and-setup.yml` is protected and is **not** accepted inside routine update ZIPs. A workflow-protocol change is supplied as the companion `update-and-setup.yml` file and installed once through GitHub's web editor. Routine application releases do not require another workflow edit.

The root `.ems-update-manifest.json` and `.ems-handoff-base.md` are archive control members. The updater consumes them and does not copy either into the repository. The ZIP's `files` and `deletions` lists must exactly match all repository files in the archive. The separate HANDOFF base member must be present and match its SHA-256. Extra/missing members, unsafe paths, symlinks, oversized files, duplicate paths, protected paths and invalid hashes are rejected before any write.

**Protocol-v2 manifest schema 2** is retained for the one-time EMS-0005 bootstrap and historical EMS-0001 through EMS-0004 releases. It is not the normal future release format. Every schema-v2 archive includes:

- `project_id: "n0nam3-bot/EMS"`, an `EMS-####` release ID, and a strictly increasing integer sequence.
- The full 40-character `base_commit` as source-snapshot provenance for the audit trail. It is not used as a fragile whole-repository lock and does not have to be the current `main` HEAD.
- A SHA-256 for every payload and a SHA-256 of every source target as it existed when the delta was prepared. Current source targets must still match their base hash exactly. Changes to unrelated files or commits do not block an update; changes to a target source file do.
- An embedded `.ems-handoff-base.md`, containing the exact base copy of `HANDOFF.md`, plus `handoff.base_sha256` in the manifest.
- A `release` object with `id`, `sequence` and `previous_sequence`; the sequence must be exactly current + 1.
- A `handoff` object with `base_revision`, `revision`, `base_member` and `merge_strategy: "git-three-way"`; the revision must be exactly current + 1.
- Updated root `HANDOFF.md` and created/updated root `.ems-project.json` on every release.

`HANDOFF.md` is never protected by a blanket commit-SHA stale check. The updater performs a three-way merge using the embedded base HANDOFF, the latest checked-out `main/HANDOFF.md`, and the incoming HANDOFF. Independent edits from both sides are retained. If the same text is changed incompatibly on both sides, it preserves the current-main wording, incoming wording and common base in a collapsible comparison block; source-target hash mismatches still stop the update. The embedded base means this merge still works even if a source ZIP omitted `.git` history, a later commit advanced `main`, or commit history was rewritten.

For all other updated/deleted source files, exact SHA-256 preconditions prevent overwriting a changed target. The full checked-out `main` SHA is resolved at runtime and written to the Actions log/summary alongside the archive's provenance SHA, project ID, release ID/sequence, HANDOFF revision, database requirement and changed paths.

The canonical machine-readable version registry is `.ems-project.json`. It records the repository identity, default branch, protocol version, current release sequence/ID, canonical HANDOFF path/revision, and latest applied release facts. The first-line `EMS-HANDOFF-META` marker in `HANDOFF.md` mirrors the registry. Future tasks must read both before preparing a release. Backend health build numbers are separate from the EMS release sequence.

The first protocol-v2 release bootstraps `.ems-project.json` as `EMS-0001`. If an earlier handoff-only upload already placed the exact target HANDOFF marker on `main` but no registry exists, the updater recognizes that precise marker as a recoverable pre-published handoff and bootstraps the matching registry. It does not infer or reset a version from unmarked prose. After EMS-0001, schema-v1 manifests are rejected and the release sequence cannot be reset.

**Protocol-v2 root-archive rule (EMS-0005 bootstrap only):** upload exactly one file named `ems-update.zip` at the repository root while the v2.2 updater is still installed. This rule ends when the Protocol-v3 workflow is installed. Do not put loose `.sql` files, secrets, credentials, patient/staff data or production database dumps into any archive.

**Protocol-v3 schema 3:** future packages must declare `schema_version: 3`, match the filename `EMS-####-lowercase-title-slug.zip`, and be committed directly under `uploads/`. The v3 workflow automatically detects the new/modified package and runs the full candidate preflight before any production migration/source publication. The exact release contract and installation order are in §4.8.
### 4.7 Permanent project identity, release numbering and HANDOFF synchronization

Root `.ems-project.json` is the canonical machine-readable identity/version registry. The initial `EMS-0001` delivery creates it. During the EMS-0005 transition, the registry remains schema-v2-compatible; the installed Protocol-v3 updater advances `update_protocol_version` to 3 when it first validates/applies a schema-v3 release. It records:

- `project_id`: `n0nam3-bot/EMS`; `default_branch`: `main`;
- `update_protocol_version`: `2` at the EMS-0005 bootstrap; Protocol v3 upgrades the registry to `3` on its first schema-v3 release;
- monotonically increasing `release_sequence` and matching `release_id` (`EMS-0001`, `EMS-0002`, ...);
- `handoff_path`: `HANDOFF.md`; monotonically increasing `handoff_revision`;
- latest release provenance, the full checked-out `main` SHA observed at validation, database requirement and apply timestamp.

The first line of `HANDOFF.md` contains `<!-- EMS-HANDOFF-META {JSON} -->`. Its `project_id`, `release_id`, `release_sequence` and `revision` must match `.ems-project.json` after bootstrap. The human-readable handoff remains the full operating manual; the JSON registry is the concise, authoritative version index.

At the start of every task, read the entire root `HANDOFF.md`, read `.ems-project.json`, resolve the live `main` HEAD, compare the newest status-log entry with actual commit history, and record the full 40-character HEAD SHA. The exact HANDOFF path is always the repository-root `HANDOFF.md` URL linked at the top of this file. Do not infer current branch state from a ZIP name, archive comment or an old assistant message.

For each release, increment `release_sequence` and `handoff_revision` by exactly one. `base_commit` is recorded as provenance. Actual stale-file protection uses SHA-256: source targets must match the exact bytes from the prepared base; the updater uses the archive's embedded base HANDOFF to three-way merge the incoming file with the current branch version. This design specifically prevents a separate HANDOFF edit or an unrelated upload commit from producing the old `Stale-file protection: HANDOFF.md changed after base commit ...` failure. A changed source target blocks application. Overlapping HANDOFF edits are recorded without discarding either version.

The workflow resolves the full checked-out `main` SHA immediately after checkout and writes repository identity plus that SHA to the Actions summary before archive validation continues, so later validation failures still identify the exact branch state. After reading the manifest it also records the package provenance SHA, EMS release ID/sequence, HANDOFF revision and database requirement. On successful publication the summary records changed files/deletions and the final published source commit SHA. The update workflow commits the merged HANDOFF and version registry with the source changes, and removes the processed root ZIP. Record the same success/failure evidence in the HANDOFF status log. Backend health build numbers are independent and must never be used as EMS release numbers.

**Bootstrap recovery:** if `.ems-project.json` does not yet exist but the current root HANDOFF already contains a valid EMS marker from the exact pending release (for example, the owner separately committed the handoff download before the ZIP), the first v2 run may register that exact target as EMS-0001. It also accepts an existing marker matching the manifest's stated previous revision. Any unrelated, malformed or future marker is rejected; it is never silently reset.

**Normal future release:** read `.ems-project.json`; choose the next sequence/ID and next HANDOFF revision; prepare the delta against current source; include the exact base `HANDOFF.md` as `.ems-handoff-base.md`; compute all SHA-256 values; update both the HANDOFF marker and registry; create the manifest; validate the ZIP; then upload it. The update workflow resolves actual current `main` HEAD itself, so the package does not need to predict the later archive-upload commit SHA.


### 4.8 Verified Protocol-v3 state and recovery procedure (2026-12-06)

**Pre-EMS-0007 audit snapshot:** `.ems-project.json` records EMS-0006 / sequence 6 / HANDOFF revision 6 and `update_protocol_version: 2`. The live `.github/workflows/update-and-setup.yml` has been replaced with the Protocol-v3 updater: it watches direct additions/modifications/renames under `uploads/*.zip`, requires a schema-v3 manifest, validates exact per-target SHA-256, stages candidate files in the runner, runs backend/PostgreSQL 16 + PostGIS tests and web tests/production build before DB/source publication, requires explicit `approve_database_migration` for a `requires_database: true` package, and defaults both account reset flags OFF. On successful publication it creates `uploads/processed/EMS-####.json` and removes the release ZIP from the current tree. On failure the ZIP remains with diagnostics.

**Pre-release blockers and required installation actions for EMS-0007:**

1. At the inspected HEAD, `.github/workflows/uploads-intake.yml` was still the legacy schema-v2 bridge. It listens to the same `uploads/*.zip` push and stages the old root `ems-update.zip`; the EMS-0007 installation procedure deletes it before the EMS-0007 archive is uploaded. Do not reinstall it.
2. `uploads/EMS-Protocol-v3-Workflow-Repair-Kit.zip` was not an application release. It contained workflow installation aids rather than root `.ems-update-manifest.json` with `schema_version: 3`. Update and set up #46 correctly rejected it at validation. The installation procedure deletes it from the current inbox; a deletion-only v3 event is a successful no-op.
3. The normal package path is automatic. Do not manually run **Actions → Update and set up** after a normal upload. Manual dispatch is reserved for retrying a still-pending exact `uploads/<filename>.zip` or for a reviewed manifest-declared DDL package; the exact `archive_path` is required. `approve_database_migration` defaults OFF. `setup_company` and `setup_platform_admin` remain OFF.
4. EMS CI #38 was triggered by cleanup of the prior EMS-0006 ZIP, not by a new application source publication. Backend/PostGIS passed; web failed because `render.test.jsx` queried `Medic 8` before opening **View timeline** and waiting for **Call timeline**. The timeline endpoint provides the unit designation, and `reports_console.jsx` renders it after opening the timeline. EMS-0007 moves that test assertion after the timeline is loaded; no component change is indicated by this failure.
5. EMS CI #39 was skipped because the invalid workflow-kit upload failed updater validation. This is expected: no release was published, so no post-publication CI should run.

**Required one-time GitHub web-UI recovery sequence:**

1. Verify `.github/workflows/ci.yml` contains the already-installed EMS-0007 receipt gate. It runs post-update CI only if the successful updater run has a newly added `uploads/processed/EMS-####.json` receipt after its upload-commit SHA; deletion-only/no-op events are skipped.
2. Delete `.github/workflows/uploads-intake.yml`. Do not leave the old schema-v2 bridge enabled alongside the v3 updater.
3. Delete `uploads/EMS-Protocol-v3-Workflow-Repair-Kit.zip`. Do not upload a workflow kit or loose files under `uploads/`.
4. Upload exactly one valid schema-v3 package, `uploads/EMS-0007-r7-timeline-readme-create-fix.zip`, and commit directly to `main`. Do not unzip it, copy its members, create root `ems-update.zip`, or manually dispatch the updater for a normal release.
5. Verify the updater’s candidate backend/PostGIS tests, web/Vitest tests and production build. Only if those pass will it publish source, advance `.ems-project.json` to sequence 7 / HANDOFF revision 7 / protocol 3, write the processed receipt and remove the package from the current inbox.
6. EMS CI then runs only because the new receipt exists. Require backend/PostGIS, web tests and production build to pass on the published source before marking R7/R8 CI-verified. Keep R7 metric-definition, tenant/role/privacy and desktop/phone acceptance separate.

**Release package safety:** EMS-0007 declares `requires_database: false`; no production DDL or account bootstrap occurs. Never enable database migration approval for it. Public `uploads/` archives remain visible in Git history after deletion from the latest tree; packages must contain only source/tests/docs, never secrets, credentials, patient/staff data or production dumps.


### 4.5 Database migration invariant

`backend/migrate.js` applies the ordered base migrations for a fresh database. The hardened updater classifies the database using sentinel schema objects and verifies the restricted `ems_app_runtime` role. It runs base migrations only for a completely fresh schema, skips them for a complete schema, and fails closed on partial/unexpected schemas. Fresh setup requires `RUNTIME_DB_PASSWORD` so the restricted role is not silently skipped.

Existing-database changes go in `UPGRADE_SQL` in `backend/scripts/upgrade.js` (with dispatch timeline SQL in `upgrade_dispatch.js`). The deployment workflow calls `backend/scripts/run_upgrade.js`, which imports those existing SQL exports, validates `MIGRATION_DATABASE_URL`, applies both SQL blocks in one transaction and sets connection/statement timeouts. Do not duplicate the SQL in the runner. Any new tenant-owned table must:

1. Enable row-level security and the `tenant_isolation` policy.
2. Be added to the explicit `GRANT` list for `ems_app_runtime`.
3. Be added to the runtime `REVOKE UPDATE, DELETE` list if append-only.
4. Be tested by upgrading from the previous schema, running the new upgrade at least twice, and exercising the affected API under the restricted runtime role.

Tests may grant broadly in their setup, so passing tests alone does not prove the production grants are correct.

### 4.6 Rollback and residual sequencing risk

- Prefer a known-good Vercel deployment rollback if appropriate; a Vercel code rollback does not reverse database DDL.
- The hardened workflow applies the database upgrade before publishing the source commit. If the database upgrade fails, the code commit is not pushed. If the schema upgrade succeeds but the later source commit/push fails, the database may be ahead of the deployed code; keep `UPGRADE_SQL` additive and backward-compatible and inspect the workflow summary before retrying.
- Use the manifest's exact base commit, per-file base SHA-256 checks and release sequence. Unchanged targets can be applied even when unrelated commits advanced `main`. `HANDOFF.md` uses the protocol-v2 three-way merge; if a targeted source file changed or the HANDOFF has overlapping edits, rebuild the delta from current `main` and resolve the actual conflict rather than weakening protection.
- The November rollback cause is unknown. Never infer a cause or repeat a rollback without inspecting the exact commit range and intended changes.

### 4.9 Versioned release history (canonical)

- Each release has one compact history folder at `releases/EMS-####/` containing its changelog, release manifest/receipt notes, and any release audit relevant to that version.
- `HANDOFF.md` remains the only operating handoff and stays at the repository root. It references the release folders; do not create a separate `handoff/` directory or duplicate the HANDOFF.
- Application source is never copied into release-history folders. Source files remain in their canonical paths such as `backend/` and `web/`; release folders contain records only.
- The incoming archive is committed directly under `uploads/` using `EMS-####-descriptive-title.zip`. The installed intake workflow validates it, stages the archive for the updater, and the updater applies the archive's repository-relative paths. Do not manually unzip, move, or copy application files.
- The public `uploads/` inbox and its Git history are public. Upload only source/tests/docs; never include credentials, secrets, patient/staff data, production database dumps, or any confidential record.

## 5. Architecture & Invariants

### 5.1 Key files

```text
.github/workflows/update-and-setup.yml   versioned uploads inbox; auto validation/preflight/database/publish (Protocol v3 prepared)
.github/workflows/ci.yml                 PostGIS backend tests + web tests/build + retained diagnostics (companion prepared)
vercel.json                              backend/web routing
backend/server.js                        Express entry point and /health build marker
backend/backend_db.js                    pool, withTenant(), RLS/isolation checks
backend/backend_auth.js                  sessions and auth/role helpers
backend/backend_mfa.js                    TOTP/recovery and MFA-secret encryption
backend/backend_dispatch.js               dispatch lifecycle helpers
backend/backend_geocode.js                Census + Nominatim geocoding
backend/backend_routes_*.js               API routers by domain
backend/backend_routes_reports.js          event-ledger response metrics and reporter-only call timeline endpoint
backend/migrate.js                        ordered base migrations/fresh setup
backend/migrations/*.sql                  base schema; preserve file names/order
backend/scripts/upgrade.js                UPGRADE_SQL; subsequent DDL path
backend/scripts/upgrade_dispatch.js       incident_events/call timeline DDL
backend/scripts/run_upgrade.js            validated, bounded, transactional deployment entry point
backend/scripts/bootstrap.js              company and owner bootstrap
backend/scripts/bootstrap_platform.js     separate platform-admin bootstrap
backend/tests/*.test.js                   backend integration suites
web/src/App.jsx                           authentication, session, nav and screen mapping
web/src/api.js                            API client/session token handling
web/src/consoles/*.jsx                    application screens/shared UI
uploads/                                  versioned release inbox (Protocol v3)
uploads/processed/                        permanent JSON release receipts
docs/EMS_RELEASE_AUDIT_2026-12-06.md      R7/R8 and update-pipeline audit
web/src/consoles/team_console.jsx         field/office personnel, units, vehicles, saved places; PersonDetails currently edits crew unit/seat
web/src/consoles/ops_console.jsx          operational crew/vehicle assignment UI; assignment control source for R18
web/src/consoles/schedule_console.jsx     schedule/time selection UI and date-only handling
web/src/consoles/call_form.jsx            call intake, address search and manual pin picker
web/src/consoles/map_kit.jsx              shared Leaflet helpers and map presentation
web/src/consoles/reports_console.jsx       event-based response metrics, recent calls and per-call timeline UI
web/src/appearance_preferences.js         local per-user theme storage
web/src/appearance.css                    main Dark/Light appearance rules
web/src/appearance_light_fixes.css        supplemental Light-mode fixes; in source snapshot 50fec357
web/src/EMSChromeEnhancements.jsx         New Call window and appearance UI enhancements
web/src/DispatchReliability.jsx           Dispatch-only freshness/connection indicator
web/src/dispatch_reliability.js           request classification, in-flight write coalescing and stale threshold
web/src/__tests__/*.test.*                all web tests (currently three test files)
web/vite.config.js                        Vite/Vitest config, including Node 25+ storage workaround
backend/backend_routes_admin.js           personnel, crew/unit/seat API; placeCrewMember and reconcileUnit logic
backend/backend_routes_units.js           unit routes and unit data returned to consoles
backend/migrations/ems_dispatch_core_schema.sql  core crew_members, units and unit_crew_assignments schema
backend/migrations/crew_seat_role_schema.sql     driver/non_driver enum and one-active-driver index
backend/scripts/upgrade.js                UPGRADE_SQL for existing database changes
backend/scripts/upgrade_dispatch.js        dispatch-specific existing-database upgrade SQL
backend/scripts/run_upgrade.js             transactional runner for existing-schema upgrades
backend/tests/*.test.js                    backend integration tests (currently six test files)
```

### 5.2 Multi-tenancy and database

- PostgreSQL RLS is the tenant boundary. Company-owned tables use `tenant_id`, RLS and `tenant_isolation`; `withTenant()` sets tenant and acting-user context transaction-locally.
- Two database logins are intentionally separate: owner/migration/bootstrap credentials, and restricted `ems_app_runtime` credentials for the API. Runtime must not bypass RLS.
- Authentication before tenant context is known uses specific `SECURITY DEFINER` lookup functions; do not create casual cross-tenant query paths.
- Audit records, unit status history, PCR amendments/events, checks and other evidence tables are append-only for the runtime role. Do not add update/delete access without an explicit design decision.
- Audit records are hash-chained per company. Never log patient values or secrets.

### 5.3 Authentication and sessions

- Company sign-in is password + mandatory authenticator/MFA. Passwords use scrypt. First sign-in includes setup/enable and recovery codes. Platform-admin sessions are separate.
- `SESSION_SECRET` signs HS256 sessions and currently also roots MFA-secret encryption. Do not rotate without a migration/re-enrolment plan.
- Requests re-check user, company and roles. Deactivation/role changes should take effect on subsequent requests.
- Browser session is stored in `localStorage["ems:session"]` (known hardening issue §11.12).
- Roles include `dispatcher`, `crew`, `supervisor`, `qa_qi`, `compliance_officer`, `biller`, `it_admin` and `read_only_auditor`. Users may hold multiple roles; clinical levels include MVO, EMT, AEMT and paramedic.

### 5.4 Authorization reality — do not misrepresent it

The frontend menu is only a presentation filter. Server-side authorization must decide every action. Known incident/dispatch and unit-status authorization gaps remain; incident reads expose patient/contact fields more broadly than the intended final policy. The owner explicitly deferred dispatch permission changes during development. Keep this issue open and do not change access as part of unrelated work. Resolve the authorization matrix and data redaction before any real-data pilot or operational use.

### 5.5 Realtime behaviour

Socket.IO code exists for non-Vercel hosting. It is not active as a long-lived service on Vercel. The deployed app uses polling (Dispatch/Field approximately every 10 seconds; OPS approximately every 15 seconds per current source notes). R6 Phase 1 adds a server-generated `X-Server-Time` header, exposed through CORS, and a Dispatch-only client indicator that reports last successful incident/unit sync, marks data stale after 30 seconds, and shows recent polling failures. This is a freshness cue layered over polling, not realtime push and not a guarantee that every screen has synchronized. Any move beyond one always-on process needs a managed pub/sub or a Redis adapter and explicit deployment design.

### 5.6 Maps, routing and geocoding

- `GEOCODE_ENABLED=true` enables server address search. Providers: US Census geocoder and OpenStreetMap Nominatim.
- Leaflet 1.9.4 is loaded from a CDN; route/ETA uses public OSRM demo; optional traffic display uses `VITE_TOMTOM_KEY`. None of the public/free services has a production SLA.
- The optional geocoder `span` biases search around a supplied map centre, is clamped to 0.005–0.5 degrees and is not a hard geographic filter.
- Manual pickup/destination pins are supported. Manual coordinates remain tied to the selected point; search-derived coordinates are tied to search text.
- A manual pin is not reverse-geocoded/verified as a postal address. Keep this distinction visible.
- Every Leaflet map must remain in its own stacking context (`isolation: isolate`) so its z-index layers do not cover dialogs/sheets.

### 5.8 Incident reporting and timeline

- `incident_events` is the append-only source for call lifecycle event times. Events are inserted in the same transaction as their dispatch/unit lifecycle change; runtime has SELECT/INSERT and no UPDATE/DELETE. `incident_unit_assignments` supplies each unit's assigned/unassigned interval.
- R7 response metrics use `incidents.call_received_at` and `incidents.dispatched_at` plus event/assignment pairs: dispatch = received→dispatched; turnout = assignment→first `unit_en_route`; travel = that responding unit's `unit_en_route`→`unit_on_scene`; total response = received→first `unit_on_scene`. Missing events remain null; never infer a duration from current unit status or `unit_status_history`.
- `GET /reports/response?days=7|30|90|365` is available to `supervisor`, `it_admin`, `compliance_officer` and `read_only_auditor`. It returns aggregate metrics, daily call counts and a maximum of 25 recent call identifiers/status summaries, without patient/contact/address/chart/free-text fields.
- `GET /reports/calls/:id/timeline` uses the same report-role allowlist and tenant RLS context. It returns minimal operational event metadata, current unit/vehicle designation, timestamps and measured intervals. It deliberately omits `incident_events.note`, `override_reason`, patient/contact data, scene/destination addresses and PCR content. No new schema or DDL is introduced by R7.
- Vehicle/unit designation is joined at read time; if an agency renames a vehicle later, older timeline rows can show its current designation because `incident_events` stores a unit ID, not a designation snapshot. Do not describe the current label as an immutable historical snapshot.

### 5.7 Web app and appearance

- The app is a hash-routed single-page application. `ROLE_VIEWS` in `web/src/App.jsx` controls navigation visibility only.
- `web/src/main.jsx` imports `appearance.css` followed by `appearance_light_fixes.css` and mounts `EMSChromeEnhancements`; R6 also mounts `DispatchReliability` and installs a Dispatch-scoped fetch observer before React mounts. The supplemental stylesheet exists in the `50fec357...` source snapshot, but CSS presence is not proof that every Light-mode surface is correct.
- `web/src/DispatchReliability.jsx` renders the Dispatch freshness/connection status; `web/src/dispatch_reliability.js` observes `/incidents` and `/units` reads, exposes the 30-second stale threshold, and coalesces identical in-flight lifecycle writes.
- Settings → Appearance offers Dark and Light. Preference is keyed to the signed-in user in browser `localStorage`; there is no account-backed preference API or cross-device synchronization.
- New Call has expand/restore controls and retains minimize-to-tray behaviour. Owner confirms controls are visible; interaction/layout QA remains open.

## 6. Domain Model and Vocabulary

| Term | Meaning |
|---|---|
| Company / agency / tenant | One customer. Company-owned data must be isolated by database RLS. |
| Unit | A crewed team (e.g. Medic 1) with BLS, ALS or CCT capability. A unit is not the physical ambulance. |
| Fleet vehicle | The physical ambulance in `fleet_vehicles`; OPS assigns it to a crewed unit. Inspections belong to the vehicle. |
| Crew seat | `driver` or `non_driver`; up to three people per unit. Field level/certification rules constrain staffing. The owner requires a future employee-level drive-eligibility setting separate from clinical level; it is not implemented in this source snapshot. |
| Incident / call | `emergency_911`, `ift_scheduled`, `ift_on_demand` or `mutual_aid`; priority is critical, emergent, urgent or routine. Has a scene and optional destination. |
| Assignment | `incident_unit_assignments` with primary, ALS intercept, support or mutual-aid role. Database constraints govern active assignments. |
| Call timeline | Append-only `incident_events`, written with lifecycle changes. Contains operational event metadata, not patient narrative. |
| ePCR | Draft → submitted → QA approve/reopen → finalized. Finalized charts are locked; amendments are separate records. |

## 7. API Map and Role Notes [code]

All application routes are mounted under `/api`. Login/MFA challenge routes are public; company routes require a company session; platform routes require the separate platform session.

| Area | Main purpose | Current note |
|---|---|---|
| Health | `GET /health`, `/api/health` | Public; returns status, build and key/secret status. |
| Sign-in | `/auth/login`, MFA setup/enable/verify | Public challenge flow. |
| Me | `/auth/me`, stats/password | Signed-in company user. |
| Incidents | list/read/create/update/cancel/assign/release/complete and events | Broad access gap remains; see §11.2/§11.7. |
| Mutual aid | grant/revoke | Current source has supervisor/compliance checks; inspect exact route guards before changing. |
| Units/location | list, status and location | Own-unit handling is limited; access gap remains. |
| Admin/staffing | users, units, crew seats, certifications, roster | Uses `ADMIN`/`STAFFING` helper groups; do not infer final permission matrix from helpers. |
| Geocoding | `GET /geocode?q=&lat=&lon=&span=` | Authenticated user; `GEOCODE_ENABLED` required. |
| Fleet/inspections/facilities | vehicles, checks, saved facilities | Action-specific role rules. |
| Schedule | schedule create/update/delete/apply and own schedule | Staffing management and personal schedule views. |
| ePCR | chart, vitals, procedures, medication, disposition and submit | Per-chart access rules; schema/workflow gaps remain. |
| QA | review, approve, reopen | `qa_qi` path. |
| Reports | `GET /reports/response?days=...`, `GET /reports/calls/:id/timeline` | Reporter-only (`supervisor`, `it_admin`, `compliance_officer`, `read_only_auditor`); metrics/timeline are derived from `incident_events` + assignment history and omit patient/address/narrative fields. |
| Compliance/audit | certification, review, audit/verify | Exact guards vary by route. |
| Platform | tenant/account management | Platform admin only; deliberately no call/chart read access. |

Backend helper groups include `ADMIN` (supervisor and IT admin), `STAFFING` (supervisor, IT admin and dispatcher) and `AUDIT` (compliance officer and read-only auditor). These groups are source implementation details, not an owner-approved final dispatch authorization matrix.

## 8. Environment Variables (names only)

Never place values in this file or request secret values in chat. The owner alone can confirm which variables are currently configured in Vercel/GitHub.

| Where | Variable | Purpose / note |
|---|---|---|
| Vercel backend | `DATABASE_URL` | Restricted `ems_app_runtime` connection. |
| Vercel backend | `SESSION_SECRET` | 32+ random characters; session signing and current MFA encryption root. |
| Vercel backend | `GEOCODE_ENABLED` | Must be exactly `true` to enable address search. |
| Vercel backend | `ALLOWED_ORIGIN` | Web app origin for CORS. |
| Vercel backend | `PG_POOL_MAX` | Optional pool size; default 3 on Vercel. |
| Vercel backend | `JWT_PUBLIC_KEY` | Legacy RS256 path; normally unset. |
| Vercel backend | `WS_REVALIDATE_MS` | WebSocket recheck interval; sockets not active on Vercel. |
| Vercel web build | `VITE_API_URL` | Defaults to same-origin `/api`. |
| Vercel web build | `VITE_TOMTOM_KEY` | Optional public traffic key; visible in browser bundle. |
| GitHub Actions | `MIGRATION_DATABASE_URL` | Direct Neon owner/migration connection. |
| GitHub Actions | `RUNTIME_DB_PASSWORD` | Restricted runtime-role password for setup. |
| GitHub Actions | `ADMIN_PASSWORD` | Company-owner password used only when setup/reset is selected. |
| GitHub Actions | `PLATFORM_ADMIN_PASSWORD` | Separate platform-admin password, only when creating/resetting that admin. |
| Tests only | `TEST_DATABASE_URL`, `NO_SHIM` | Disposable test DB and optional storage-shim diagnostic. |

## 9. Testing and Verification

### 9.1 Historical results (not current-run counts)

| Check | Last recorded result | Evidence |
|---|---:|---|
| Backend suites | 90/90 passed | 2026-11-29 historical sandbox run |
| Web render tests | 72/72 passed | 2026-11-29 historical sandbox run |
| Web production build | Passed; prior bundle recorded 457 kB JS / 133 kB gzip | 2026-11-29 historical sandbox run |
| Fresh migrate/upgrade twice/bootstrap twice | Passed | Earlier sandbox run; see historical delivery notes |
| Production-style upgrade of existing database | Passed | 2026-11-24 sandbox run |
| Restored backend live smoke test | 20/20 operations | 2026-11-24 sandbox run |
| Owner production confirmation | Build 10; synthetic call created and unit assigned | 2026-11-25 owner report |

Do not present these as freshly run results for the current branch.

### 9.2 Current CI result

The last independently verified green source/CI baseline remains EMS CI #12 on `dc74f1b` (historical). Latest published-source run: EMS CI #35 on full commit `75d3318bb58a88c11a6b9d744eb779474c9eae0d` (EMS-0005). The PostgreSQL 16 + PostGIS backend job passed. The web job failed at `web/src/__tests__/render.test.jsx:777`: `findByText("Critical")` raised a multiple-elements error because the Reports screen intentionally displays the priority in both a table cell and a badge. The failure is a test-selector ambiguity; the production build step was not reached. EMS-0006 replaces this with an explicit assertion for both matching elements, removes arbitrary `detail.reason` free text from the Audit Trail summary, and adds a regression test that verifies such a reason is omitted. Those EMS-0006 changes have not yet run in Vitest/CI. Do not call R7/R8 CI-verified until the full backend/PostGIS suite, web tests and production build on the EMS-0006 published source all pass.

### 9.3 Test safety

Backend tests can execute `DROP SCHEMA public CASCADE` and may reset the `ems_app_runtime` password. Use only the disposable CI/test database. A mocked test cannot prove RLS, grants, transactions or race behaviour; run database changes against real PostgreSQL/PostGIS.

### 9.4 CI trigger semantics

The update workflow writes commits using `GITHUB_TOKEN`; a normal push-triggered workflow is not relied upon for the generated “Apply update” commit. CI instead uses the `workflow_run` trigger after a successful **Update and set up** workflow. The push/PR triggers ignore ZIP-only uploads and edits to `ci.yml` itself. Do not put CI workflow files in a routine update ZIP.

### 9.5 Browser verification

jsdom does not calculate layout or prove pointer/touch geometry. Use a real desktop and phone browser to check size, clipping, scroll, z-index, keyboard/focus, draft preservation and map redraw. A successful build does not prove those behaviours.

<details>
<summary>Concurrent HANDOFF edits retained — EMS-0001 (overlap 8)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
### 9.6 Exact CI-equivalent local reproduction

The authoritative CI recipe is `.github/workflows/ci.yml`. It uses Node.js **26** for both jobs, PostgreSQL 16 with PostGIS image `postgis/postgis:16-3.4` for the backend job, `npm ci` from each lockfile, all backend tests, all web tests, and the web production build. Use Node 26 for local reproduction as well; Node 22.16.0 is below the engine requirements of dependencies in this snapshot and is not an equivalent environment.

The backend suite currently discovers these six files through the shell-expanded `tests/*.test.js` glob:

- `backend/tests/api-client.test.js`
- `backend/tests/auth-admin.test.js`
- `backend/tests/dispatch-lifecycle.test.js`
- `backend/tests/geocode.test.js`
- `backend/tests/isolation.test.js`
- `backend/tests/manning.test.js`

The web suite currently contains:

- `web/src/__tests__/appearance_preferences.test.js`
- `web/src/__tests__/dispatch_reliability.test.js`
- `web/src/__tests__/render.test.jsx`

Run the backend integration suite only against a disposable PostGIS database. The test setup executes `DROP SCHEMA public CASCADE`, recreates the schema, applies the real migrations, and may reset the `ems_app_runtime` role password to a test value. Never point `TEST_DATABASE_URL` at production, staging with useful data, or the local app database.

The following Bash sequence reproduces the two CI jobs locally when Node 26 and Docker are installed. It creates a dedicated database/container rather than using `backend/docker-compose.yml`&#x27;s `ems_dispatch` application database:

```bash
set -Eeuo pipefail

docker rm -f ems-ci-postgis &gt;/dev/null 2&gt;&amp;1 || true
docker run -d --name ems-ci-postgis \
  -e POSTGRES_USER=ems_app \
  -e POSTGRES_PASSWORD=ems_ci_only_password \
  -e POSTGRES_DB=ems_dispatch_test \
  -p 5432:5432 \
  postgis/postgis:16-3.4 &gt;/dev/null
cleanup() { docker rm -f ems-ci-postgis &gt;/dev/null 2&gt;&amp;1 || true; }
trap cleanup EXIT

until docker exec ems-ci-postgis pg_isready -U ems_app -d ems_dispatch_test &gt;/dev/null 2&gt;&amp;1; do
  sleep 2
done

# Backend: real PostgreSQL/PostGIS integration tests; destructive to this DB.
(
  cd backend
  npm ci --no-audit --no-fund
  TEST_DATABASE_URL=&#x27;postgres://ems_app:ems_ci_only_password@127.0.0.1:5432/ems_dispatch_test&#x27; npm test
)

# Web: jsdom tests plus the production bundle.
(
  cd web
  npm ci --no-audit --no-fund
  npm test
  npm run build
)
```

If host port 5432 is occupied, publish the container on another host port (for example `-p 5433:5432`) and change the `TEST_DATABASE_URL` port to 5433. If a step fails, keep the exact first failing command/output; do not describe later skipped steps as passed. `npm ci` must complete successfully before running tests. `npm test` in `web` invokes `vitest run`; `npm run build` invokes Vite production build. The two jobs may be run independently, matching CI.

To verify backend JavaScript syntax without starting PostgreSQL:

```bash
find backend -type f -name &#x27;*.js&#x27; -print0 | xargs -0 -n1 node --check
```

This syntax check is supplementary; it does not replace backend integration tests. JSX, CSS bundling and import resolution are exercised by the web test/build jobs.

### 9.7 Fresh database, existing-schema upgrade and RLS verification

`backend/migrate.js` currently applies eight ordered base migration files, then `UPGRADE_SQL` and `UPGRADE_DISPATCH_SQL` in separate transactions. The order is:

1. `ems_dispatch_core_schema.sql`
2. `epcr_clinical_schema.sql`
3. `protocol_reference_schema.sql`
4. `mutual_aid_schema.sql`
5. `multi_unit_incidents_schema.sql` (must follow mutual aid)
6. `crew_seat_role_schema.sql`
7. `pcr_finalization_schema.sql`
8. `audit_schema.sql` (last; attaches audit triggers)

It creates/updates restricted `ems_app_runtime` only when `RUNTIME_DB_PASSWORD` is supplied. Do not run the app as the migration/owner role: table owners bypass RLS. The runtime role must not own application tables, be superuser or have `BYPASSRLS`.

For a **fresh disposable application database** (not the destructive test database), run:

```bash
cd backend
MIGRATION_DATABASE_URL=&#x27;postgres://&lt;migration-user&gt;:&lt;password&gt;@127.0.0.1:5432/&lt;fresh-db&gt;&#x27; \
RUNTIME_DB_PASSWORD=&#x27;&lt;disposable-runtime-password&gt;&#x27; npm run migrate
```

For an **existing-schema upgrade** against its own disposable restored database, use the current `backend/scripts/run_upgrade.js` entry point:

```bash
cd backend
MIGRATION_DATABASE_URL=&#x27;postgres://&lt;migration-user&gt;:&lt;password&gt;@127.0.0.1:5432/&lt;upgrade-db&gt;&#x27; \
node scripts/run_upgrade.js
```

Run the upgrade a second time against the same disposable database to verify idempotency. The runner requires `MIGRATION_DATABASE_URL`, uses a 15-second connection timeout and 120-second statement timeout, and applies `UPGRADE_SQL` plus `UPGRADE_DISPATCH_SQL` in one transaction with rollback on failure. For a real migration change, build the starting database from the prior release&#x27;s schema/source first; then apply the candidate upgrade. Do not substitute a fresh-database run for an existing-database upgrade test.

After migrations/upgrades, verify `ems_app_runtime` has `rolsuper=false`, `rolbypassrls=false`, does not own tenant tables, and can perform the specific API operations under tenant context. Verify cross-tenant reads/writes are denied. For each new tenant table: enable RLS and `tenant_isolation`, explicitly grant only required privileges, add it to the runtime append-only `REVOKE UPDATE, DELETE` list when appropriate, and test under the restricted runtime role. Never infer production grant correctness from a test fixture that connects as the owner.

Keep the **fresh setup**, **existing-schema upgrade**, and **full integration test** databases separate. Backend integration tests wipe `public`; running them on the migration-upgrade database destroys the evidence you were trying to inspect.

### 9.8 Manual acceptance matrix for the currently open owner requirements

Use invented/demo data only. Record device/browser, theme, screen, result and screenshot reference only when screenshots contain no real staff/patient data.

**R17 Light/Dark appearance — must check both themes, desktop and an actual phone browser:**

- Team → Users: list, expanded personnel detail, input/select, buttons, muted labels, borders, hover and selected state.
- Team → Units: unit list/detail, crew/vehicle labels, inspections and expanded panels.
- Team → Vehicles: list/detail, status chips, filters and editable fields.
- Team → Places: saved-place list/detail, inputs, controls and confirmation/selection states.
- OPS: every panel/card, fields, labels, select menus/options, seat/crew controls, selected unit/crew state and status badges.
- Schedule: Start On date, all schedule time pickers, selected date, selected time/slot, disabled state, focus, native picker indicators and validation messages.
- Maps: legend/key container and text, Leaflet zoom/layer controls, popups/tooltips, attribution and map overlays. Check stacking against dialogs/sheets; do not change tile/route/vehicle semantics to solve contrast.
- Confirm no regressions in Dark mode; check keyboard tab/focus, touch target size, page scrolling, modal clipping and map resize.

**R18 Field Personnel/driver eligibility — source change and database-backed tests required:**

- Team shows each field employee&#x27;s current unit designation, current seat/role (`Driver` / `Non-driver`) and the physical vehicle number assigned to that unit; those assignment values are read-only in Team.
- Team does not render controls that change crew unit/seat or call the assignment endpoint; OPS is the only UI for crew/unit/seat placement.
- An employee-level Yes/No eligibility control is independent of MVO/EMT/AEMT/paramedic clinical level. Eligible EMTs and medics can be selected as Drivers in OPS.
- Server-side shared assignment logic rejects a Driver placement/seat change when the employee is ineligible, regardless of which endpoint or scheduled-crewing caller is used.
- Preserve active existing Driver assignments through migration; do not silently unassign/reclassify current crews. Retain the one-active-driver-per-unit, max crew, clinical-level and certification constraints.
- Tests cover eligible EMT as driver, eligible medic as driver, ineligible employee rejected as driver on both placement and seat-change paths, ineligible employee allowed as non-driver, duplicate driver rejection, existing active driver preservation and tenant/RLS boundaries.
- Unit vehicle number is derived through the current unit-to-fleet-vehicle relationship; do not confuse a crewed unit designation with its physical ambulance number.

Passing jsdom tests or production build is not visual proof for R17. Passing mocked route tests is not proof of RLS/transaction correctness for R18. Record separate browser and real-database evidence.

INCOMING RELEASE VERSION EMS-0001 (preserved)
### 9.6 Exact CI-equivalent local reproduction

The authoritative CI recipe is `.github/workflows/ci.yml`. It uses Node.js **26** for both jobs, PostgreSQL 16 with PostGIS image `postgis/postgis:16-3.4` for the backend job, `npm ci` from each lockfile, all backend tests, all web tests, and the web production build. Use Node 26 for local reproduction as well; Node 22.16.0 is below the engine requirements of dependencies in this snapshot and is not an equivalent environment.

The backend suite currently discovers these six files through the shell-expanded `tests/*.test.js` glob:

- `backend/tests/api-client.test.js`
- `backend/tests/auth-admin.test.js`
- `backend/tests/dispatch-lifecycle.test.js`
- `backend/tests/geocode.test.js`
- `backend/tests/isolation.test.js`
- `backend/tests/manning.test.js`

The web suite currently contains:

- `web/src/__tests__/appearance_preferences.test.js`
- `web/src/__tests__/dispatch_reliability.test.js`
- `web/src/__tests__/render.test.jsx`

R7 adds a test in `backend/tests/auth-admin.test.js` that creates a Company B call and assigned unit, writes deliberately misleading `unit_status_history` rows, and verifies that report medians and the per-call timeline use only `incident_events` timestamps. It also verifies reporter-only access, invalid-ID 404 and cross-tenant 404. A `render.test.jsx` case opens the timeline from Recent calls and checks the unit, event and interval UI. The backend test is in the existing `auth-admin.test.js` suite; no new test file or DB schema is added.

Run the backend integration suite only against a disposable PostGIS database. The test setup executes `DROP SCHEMA public CASCADE`, recreates the schema, applies the real migrations, and may reset the `ems_app_runtime` role password to a test value. Never point `TEST_DATABASE_URL` at production, staging with useful data, or the local app database.

The following Bash sequence reproduces the two CI jobs locally when Node 26 and Docker are installed. It creates a dedicated database/container rather than using `backend/docker-compose.yml`&#x27;s `ems_dispatch` application database:

```bash
set -Eeuo pipefail

docker rm -f ems-ci-postgis &gt;/dev/null 2&gt;&amp;1 || true
docker run -d --name ems-ci-postgis \
  -e POSTGRES_USER=ems_app \
  -e POSTGRES_PASSWORD=ems_ci_only_password \
  -e POSTGRES_DB=ems_dispatch_test \
  -p 5432:5432 \
  postgis/postgis:16-3.4 &gt;/dev/null
cleanup() { docker rm -f ems-ci-postgis &gt;/dev/null 2&gt;&amp;1 || true; }
trap cleanup EXIT

until docker exec ems-ci-postgis pg_isready -U ems_app -d ems_dispatch_test &gt;/dev/null 2&gt;&amp;1; do
  sleep 2
done

# Backend: real PostgreSQL/PostGIS integration tests; destructive to this DB.
(
  cd backend
  npm ci --no-audit --no-fund
  TEST_DATABASE_URL=&#x27;postgres://ems_app:ems_ci_only_password@127.0.0.1:5432/ems_dispatch_test&#x27; npm test
)

# Web: jsdom tests plus the production bundle.
(
  cd web
  npm ci --no-audit --no-fund
  npm test
  npm run build
)
```

If host port 5432 is occupied, publish the container on another host port (for example `-p 5433:5432`) and change the `TEST_DATABASE_URL` port to 5433. If a step fails, keep the exact first failing command/output; do not describe later skipped steps as passed. `npm ci` must complete successfully before running tests. `npm test` in `web` invokes `vitest run`; `npm run build` invokes Vite production build. The two jobs may be run independently, matching CI.

To verify backend JavaScript syntax without starting PostgreSQL:

```bash
find backend -type f -name &#x27;*.js&#x27; -print0 | xargs -0 -n1 node --check
```

This syntax check is supplementary; it does not replace backend integration tests. JSX, CSS bundling and import resolution are exercised by the web test/build jobs.

### 9.7 Fresh database, existing-schema upgrade and RLS verification

`backend/migrate.js` currently applies eight ordered base migration files, then `UPGRADE_SQL` and `UPGRADE_DISPATCH_SQL` in separate transactions. The order is:

1. `ems_dispatch_core_schema.sql`
2. `epcr_clinical_schema.sql`
3. `protocol_reference_schema.sql`
4. `mutual_aid_schema.sql`
5. `multi_unit_incidents_schema.sql` (must follow mutual aid)
6. `crew_seat_role_schema.sql`
7. `pcr_finalization_schema.sql`
8. `audit_schema.sql` (last; attaches audit triggers)

It creates/updates restricted `ems_app_runtime` only when `RUNTIME_DB_PASSWORD` is supplied. Do not run the app as the migration/owner role: table owners bypass RLS. The runtime role must not own application tables, be superuser or have `BYPASSRLS`.

For a **fresh disposable application database** (not the destructive test database), run:

```bash
cd backend
MIGRATION_DATABASE_URL=&#x27;postgres://&lt;migration-user&gt;:&lt;password&gt;@127.0.0.1:5432/&lt;fresh-db&gt;&#x27; \
RUNTIME_DB_PASSWORD=&#x27;&lt;disposable-runtime-password&gt;&#x27; npm run migrate
```

For an **existing-schema upgrade** against its own disposable restored database, use the current `backend/scripts/run_upgrade.js` entry point:

```bash
cd backend
MIGRATION_DATABASE_URL=&#x27;postgres://&lt;migration-user&gt;:&lt;password&gt;@127.0.0.1:5432/&lt;upgrade-db&gt;&#x27; \
node scripts/run_upgrade.js
```

Run the upgrade a second time against the same disposable database to verify idempotency. The runner requires `MIGRATION_DATABASE_URL`, uses a 15-second connection timeout and 120-second statement timeout, and applies `UPGRADE_SQL` plus `UPGRADE_DISPATCH_SQL` in one transaction with rollback on failure. For a real migration change, build the starting database from the prior release&#x27;s schema/source first; then apply the candidate upgrade. Do not substitute a fresh-database run for an existing-database upgrade test.

After migrations/upgrades, verify `ems_app_runtime` has `rolsuper=false`, `rolbypassrls=false`, does not own tenant tables, and can perform the specific API operations under tenant context. Verify cross-tenant reads/writes are denied. For each new tenant table: enable RLS and `tenant_isolation`, explicitly grant only required privileges, add it to the runtime append-only `REVOKE UPDATE, DELETE` list when appropriate, and test under the restricted runtime role. Never infer production grant correctness from a test fixture that connects as the owner.

Keep the **fresh setup**, **existing-schema upgrade**, and **full integration test** databases separate. Backend integration tests wipe `public`; running them on the migration-upgrade database destroys the evidence you were trying to inspect.

### 9.8 Manual acceptance matrix for the currently open owner requirements

Use invented/demo data only. Record device/browser, theme, screen, result and screenshot reference only when screenshots contain no real staff/patient data.

**R17 Light/Dark appearance — source is updated; visual check both themes, desktop and actual phone:**

- Team → Users: list, expanded personnel detail, input/select, buttons, muted labels, borders, hover and selected state.
- Team → Units: unit list/detail, crew/vehicle labels, inspections and expanded panels.
- Team → Vehicles: list/detail, status chips, filters and editable fields.
- Team → Places: saved-place list/detail, inputs, controls and confirmation/selection states.
- OPS: every panel/card, fields, labels, select menus/options, seat/crew controls, selected unit/crew state and status badges.
- Schedule: Start On date, all schedule time pickers, selected date, selected time/slot, disabled state, focus, native picker indicators and validation messages.
- Maps: legend/key container and text, white unsaved-call marker swatch, Leaflet zoom/layer controls, popups/tooltips, attribution and map overlays. Check stacking against dialogs/sheets; do not change tile/route/vehicle semantics to solve contrast.
- Confirm no regressions in Dark mode; check keyboard tab/focus, touch target size, page scrolling, modal clipping and map resize.

**R7 Reports/timeline — implementation in EMS-0003; CI/browser acceptance pending:**

- Reports role access: supervisor, IT admin, compliance officer and read-only auditor can open Reports; ordinary crew/dispatcher roles receive 403 from both new report endpoints.
- Select each 7/30/90/365-day range and verify aggregates, daily counts, recent calls and loading/empty/error states.
- Open at least one synthetic call's timeline. Confirm call received, assignment, en-route, on-scene, release/close events appear chronologically; unit designation and timestamps are readable; Dispatch/Turnout/Travel/Response are shown only where sufficient event pairs exist.
- Verify the timeline is sourced from `incident_events` and assignment history. Missing event taps remain missing, not estimated. Compare any seeded status-history decoys with the displayed intervals.
- Test an incident from another tenant (404), an invalid UUID (404) and an ordinary crew token (403). Confirm the API does not return scene address, patient/contact details, notes, override reasons, PCR fields or narrative.
- Check the Reports screen in both Dark and Light themes on desktop and an actual phone; verify table overflow, buttons, timeline scrolling, focus and keyboard operation.
- Note that vehicle designation is joined live from the current vehicle record rather than historically snapshotted in `incident_events`.

**R18 Field Personnel/driver eligibility — implementation included; database-backed acceptance required:**

- Team shows current unit, current Driver/Non-driver role and actual physical fleet vehicle number; unit/seat/vehicle assignment fields are read-only in Team.
- Team does not render crew unit/seat mutation controls or call assignment endpoints; OPS remains the only crew/unit/seat assignment UI.
- Employee-level `can_drive` is independent of MVO/EMT/AEMT/paramedic clinical level. New field staff default No; eligible EMT, AEMT or paramedic staff may be Drivers in OPS.
- Server-side shared placement, direct seat-change, schedule create/edit and schedule-apply paths enforce eligibility. Row locks serialize eligibility changes against driver assignments; the active-driver partial unique index remains.
- First migration preserves all legacy MVO eligibility and active/future scheduled Driver assignments, while other existing staff default No; subsequent reruns do not overwrite administrator choices. Removing a field role frees current assignment and clears eligibility, while future Driver shifts must be changed first.
- Added tests cover eligible EMT/paramedic drivers, ineligible placement and seat-change rejection, current/future shift protection, field-role removal and repeatable first-run migration backfill. Duplicate-driver uniqueness continues to be covered by the existing staffing test.
- The actual physical vehicle number is derived through current unit → fleet vehicle; never confuse a unit designation with a vehicle number.

**R8 Audit Trail — implemented in EMS-0004; CI/browser acceptance pending:**

- Audit Trail is added to the main navigation only for `compliance_officer` and `read_only_auditor`, matching the existing backend `AUDIT_ROLES` allowlist. Menu visibility is not the security boundary; server `requireRole` and tenant RLS remain authoritative.
- Uses existing `GET /audit` and `GET /audit/verify`; no new API route, table, DDL, RLS policy or grant. Backend route already validates UUID/table/action/cursor filters, limits page size and writes an `auditView` record in the same tenant transaction as each read.
- Screen supports filters for table, action, actor user ID and record ID, newest-first page of 100 with `before=<last audit_id>` cursor, and explicit integrity verification results.
- Detail rendering is allowlisted: changed column names, access metadata, HTTP method, query-stripped route path and controlled reason text only. It deliberately strips all URL query values and does not render arbitrary detail JSON or before/after values. Record/actor IDs and a shortened row hash are shown as metadata.
- The screen explains that reading/verifying the log is itself recorded. Integrity verification checks this agency's own chain; RLS may also make shared mutual-aid audit entries visible in the list, so the UI does not claim verification of another agency's chain.
- Compliance → Investigations remains visible only in demo mode and is relabeled **Investigations (demo)** with an explicit not-live/not-saved warning. This conservative choice avoids presenting illustrative cases as real records because no investigations table or case-management API exists. A real investigation workflow requires a separate product/data/authorization design.
- New web tests cover initial metadata loading, filters, cursor pagination, chain verification, error state, safe detail allowlisting, query-string redaction and query encoding. Existing backend tests already cover audit-role denial, tenant isolation, read auditing and hash-chain tamper detection.
- EMS-0004 also defines semantic `--ems-*` theme tokens in both Dark and Light appearances. The R7 Reports console already consumed these names but the source snapshot defined none; this release supplies the missing definitions, including all used surface, text, border, accent, success, warning and danger tokens.
- No health marker bump; this is frontend/styles/tests/docs only. Full Vitest, production build, hosted CI and real-browser desktop/phone QA remain unrun.

Static parser checks and CSS syntax checks are not functional test proof. The full backend/PostGIS suite, web/Vitest suite/build, restricted-role RLS behavior and real desktop/phone visual check remain release acceptance gates.
</pre>
</details>
## 10. Known Issues (keep numbering stable)

Priority: **P0** = unsafe/wrong dispatch path; **P1** = important security/reliability/platform gap; **P2** = product/maintenance debt. Append new issues; do not renumber. Mark fixed issues with commit and evidence in §14.

### 10.1 Dispatch Sprint 1 restore — fixed historically

Restored in the 2026-11-24 release. Owner confirmed on 2026-11-25 that build 10 was live, a test call could be created and a unit assigned. Do not reintroduce the former broken implementation.

### 10.2 Dispatch route authorization — P0, open; owner deferred changes

Earlier probes showed roles such as `read_only_auditor` could perform incident lifecycle actions and a biller could change unit status. The current source also returns incident data more broadly than the intended patient/contact policy. Owner decision (2026-12-04): do not change dispatch permissions during development; no final matrix approved. Before operational use/real data, define server-side permissions, redact fields and add negative tests per role.

### 10.3 Backend test discovery — P1, fixed in source

`backend/package.json` now uses shell-expanded `tests/*.test.js` paths, serial execution and a 120-second per-test timeout. This replaces the manually maintained six-file list and avoids passing the test directory itself. Source at `463ee77`; owner reports the corrected CI passes.

### 10.4 Documentation drift — P1, fixed in commit 847cad8

`README.md`, `DEPLOYMENT.md`, `backend/README.md` and `HANDOFF.md` were refreshed from the live application and deployment implementation. The update was applied in commit `847cad8` (parent `601dedd`), which changed those four documents and removed the uploaded R4 ZIP. This issue is closed; keep the documents synchronized as implementation changes.

### 10.5 Update pipeline failure modes — P1, protocol v2.2 installed; monitoring ongoing

The schema-v1 workflow was superseded by protocol v2.1 before EMS-0001. Protocol v2.2 was installed separately and used by EMS-0002; the owner reports EMS-0002 worked. It reads current `.ems-project.json`, validates the current HANDOFF marker, advances release/HANDOFF counters in memory, and preserves runtime-generated timestamps. It resolves live `main` at run time, uses exact payload/source-target SHA-256 checks, and three-way merges HANDOFF while retaining overlapping text in labeled blocks. `.github/workflows/*` remains protected from routine ZIP delivery. EMS-0003 is the first following feature release using the installed workflow; monitor its actual Update and CI runs before closing this issue.

### 10.6 MFA key coupling — P1, open

`SESSION_SECRET` signs sessions and currently also protects stored MFA secrets. Add a versioned independent `MFA_ENCRYPTION_KEY` with a safe migration/re-enrolment plan before rotation is needed.

### 10.7 Incident data exposure — P1, open

Incident list/read paths expose more patient/contact fields than the future role policy should allow. Resolve with dispatch authorization and field-level redaction before real patient data.

### 10.8 Continuous integration — P1, EMS-0001 backend regression corrected in EMS-0002 [owner report]; EMS-0003 CI pending

The owner-supplied backend CI archive `128458325609` checked out `a960272ffc316bddb526da90ece57e8db0dd4938` and ran 92 tests: 83 passed, 9 failed. The first production exception was PostgreSQL `42P08` (`could not determine data type of parameter $1`) in `backend/backend_routes_admin.js` when changing a person's field level to `NULL`: `$1` was reused inside `CASE WHEN $1 IS NULL`, so PostgreSQL could not infer its type. EMS-0002 explicitly casts `$1::text` in both expressions. It also corrects the R18 driver handoff, non-overlapping schedule fixtures/cleanup and vehicle-check expectations. The owner subsequently confirmed EMS-0002 worked; exact successful CI run/SHA/test counts were not supplied. EMS-0003 introduces new backend and web tests, so the next exact CI outcome must be recorded before closing this issue.

### 10.9 Public free map/geocoding/routing services — P1, open

OpenStreetMap tiles/Nominatim, US Census geocoder, public OSRM demo routing and CDN Leaflet have no production SLA. Before real operations, evaluate reliable/contracted providers, caching, rate limits, fallback and terms.

### 10.10 No realtime push on Vercel — P2, open

Polling is current. Decide whether polling plus a stale-data indicator is sufficient or whether a separate always-on host/managed pub-sub is required.

### 10.11 Not approved for real patient or staff data — P1, hard constraint

The owner confirms the long-term goal is real patient/staff support, but the current platform is not ready or approved. Open gaps include application-layer encryption for patient identifiers, ePCR signatures/object storage, controlled-substance/protocol workflows, confirmed BAA-capable hosting, independent penetration testing/security readiness, and audit-chain limitations. The public repository adds risk. Use invented/demo data only until readiness is independently reviewed and the owner explicitly approves.

### 10.12 Browser/session hardening — P2, open

Session token is in `localStorage["ems:session"]`; page scripts can read it. CSP/security headers and broader rate limiting need review. Evaluate safer cookie/session handling without breaking MFA.

### 10.13 Repository hygiene — P2, open

Verify current ignore rules before broad changes. Keep secrets, `node_modules`, build artefacts, databases and patient/staff records out of the repo. Do not use `git add -A` carelessly.

### 10.14 Smaller technical debt — P2, open

Date-only values may shift by timezone; destructive test setup resets the runtime-role password; large console files are risky to replace; response-time metrics depend on correctly recorded assignments/status changes; stale comments and demo-only sections should be reviewed when touched.

### 10.15 Code can deploy before database upgrade finishes — P1, workflow ordering corrected; end-to-end verification pending

The installed R5 workflow stages/validates the ZIP, then runs schema classification, fresh-only base migrations, existing-schema upgrade and selected bootstrap actions before committing/pushing source. The corrected archive was applied in `edd75fd` and the owner reports CI passed. Database setup was unchecked for that no-DDL release, so live schema classification/migration remains untested. A residual database-ahead-of-code case remains possible if a future database upgrade succeeds but the subsequent source push fails; keep DDL backward-compatible and inspect the exact failed step.

### 10.16 Unit can return available with no crew after mid-call crew removal — P2, open

A previous sandbox probe showed removing crew while the unit is on a call can leave it available with zero crew after the call ends. R14 covers reconciling crew/vehicle state after completion/cancel/release and correcting fixtures.

### 10.17 Geocoder does not know every address — P2, mitigated, open

Some searches return only street-level matches. Manual pinning and nearby/cross-street search mitigate this. Reverse-geocoding, improved intersection/query matching and failure logging remain R15. A manual pin is not a verified postal address.

### 10.18 New Call window and application appearance — P2, visible; QA open

Implemented at application-source commit `9c2d989`; owner confirms Dark/Light and expanded New Call controls are visible. The current `50fec357...` source snapshot includes the supplemental `appearance_light_fixes.css` import and file for missed inline-hex panels, inputs/date/time controls, selected states, Leaflet controls and map legend. The owner subsequently reported that the Light-mode problems were not all corrected. Keep this issue open: inspect each named Team tab, OPS panel, Schedule control and map key in the actual app; amend the real component/theme source where CSS selectors are insufficient. Also verify expand → restore → minimize → reopen draft preservation, title contrast, focus/keyboard/Escape, map resize, z-index, scrolling and mobile layout. Appearance preference is local per signed-in user in the browser, not cloud-synced. Do not close this issue on CSS presence or a build alone.

### 10.19 Vitest/jsdom Web Storage collision on Node 25+ — P1, fixed in source; owner CI green

Node 25+ reserves `globalThis.localStorage`, which is undefined without a storage file. Vitest 2/jsdom could then fail when render tests call `localStorage.clear()`/`setItem()`. `web/vite.config.js` now uses `poolOptions.forks.execArgv: ["--no-webstorage"]` only on Node >=25 so jsdom can provide browser storage. Node 22/24 receive no flag. This is a test-runner configuration fix; do not alter production authentication or remove the app's storage use. Owner reports full corrected CI now passes.

### 10.20 Light-mode contrast gaps — P2, component-level source fixes published in EMS-0001; browser QA open

<details>
<summary>Concurrent HANDOFF edits retained — EMS-0001 (overlap 9)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
Owner reported that several Team detail panels (Users, Units, Vehicles and Places), OPS surfaces/fields, Schedule date/time controls and the map key remain too dark or have weak selected-state contrast when Light mode is enabled. The current consoles use inline hex colors (for example Team detail panels use `#111823`; OPS/Schedule use `#0D131B` and `#0A0E13`), while the original appearance overrides primarily matched serialized `rgb(...)` strings. The supplemental stylesheet is now present and imported in source snapshot `50fec357...`, but the owner says the delivered change did not correct everything. Treat current CSS as a partial pass, inspect computed styles and component-specific colors for every affected surface, prefer fixing shared theme tokens/component classes over accumulating brittle selectors, and add regression coverage where jsdom can assert theme attributes/classes. Then verify visually on real desktop and phone browsers. CI on the earlier `dc74f1b` baseline is not proof that `50fec357...` passes CI or that the UI is visually fixed.

INCOMING RELEASE VERSION EMS-0001 (preserved)
Owner reported that Team Users/Units/Vehicles/Places, OPS fields and panels, Schedule Start On/date/time pickers and selected states, and the map key were still difficult to read in Light mode after the earlier CSS-only package. The combined R17 source delta replaces hard-coded theme constants in Team, OPS and Schedule with semantic `--ems-*` variables, improves accent/status contrast and selected surfaces, styles native date/time picker fields and selected values, and makes Leaflet controls/map key panels readable. `dispatch_console.jsx` also gives the white unsaved-call marker a visible key treatment. The supplemental stylesheet remains loaded after `appearance.css`. This is source implementation, not visual acceptance: verify all named screens in both themes on desktop and an actual phone, including native calendar/time popup behavior, focus, hover, disabled/selected controls, Leaflet stacking, scrolling and map resize. Add/retain the screenshot/device result in §14 only after real-browser observation. No source or build test proves native picker visuals.

<details>
<summary>Concurrent HANDOFF edits retained — EMS-0003 (overlap 5)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
COMMON BASE VERSION (for comparison)
Owner reported that several Team detail panels (Users, Units, Vehicles and Places), OPS surfaces/fields, Schedule date/time controls and the map key remain too dark or have weak selected-state contrast when Light mode is enabled. The current consoles use inline hex colors (for example Team detail panels use `#111823`; OPS/Schedule use `#0D131B` and `#0A0E13`), while the original appearance overrides primarily matched serialized `rgb(...)` strings. R17 adds a supplemental stylesheet that catches these hex values, improves date/time/selected/focus states, and styles Leaflet controls and map-legend containers. The CSS update is prepared but must still pass the repository update/CI workflow and real desktop/phone visual QA; do not mark the issue fixed until the owner verifies it in the app.
&lt;/pre&gt;
&lt;/details&gt;

### 10.21 Field Personnel assignment and driver eligibility — P1, implementation included in prepared R18; database/CI acceptance open

INCOMING RELEASE VERSION EMS-0003 (preserved)
### 10.21 Field Personnel assignment and driver eligibility — P1, implementation and migration published in EMS-0001; EMS-0002 owner-reported working; operational QA open

COMMON BASE VERSION (for comparison)
### 10.21 Field Personnel assignment and driver eligibility — P1, implementation included in prepared R18; database/CI acceptance open
</pre>
</details>

<details>
<summary>Concurrent HANDOFF edits retained — EMS-0001 (overlap 10)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
The Team person-details panel in `web/src/consoles/team_console.jsx` currently exposes editable Crewing unit and Seat controls and calls `PUT /crew/:crewMemberId/unit`. The owner requires read-only assignment details in Team: current unit designation, current Driver/Non-driver role and the vehicle number assigned to that unit. Crew/unit/seat edits must be performed in OPS only. Add a separate employee-level drive-eligibility field (suggested name `can_drive`) independent of MVO/EMT/AEMT/paramedic clinical level; an EMT or medic may be eligible to drive. The current `backend/backend_routes_admin.js` shared `placeCrewMember()` forces `field_level === &#x27;mvo&#x27;` to Driver, and `PATCH /crew/:crewMemberId/seat` rejects an MVO as Non-driver. Decouple driver assignment from clinical level while preserving the separate clinical/certification requirements. Enforce eligibility in every server path that can place/change a crew seat (including shared scheduled-crewing use), preserve existing active drivers during migration, and retain one-driver-per-unit. The Team person summary/API must return the unit, seat role and fleet vehicle number. Add tests for eligible EMT/medic driver assignment, ineligible-driver rejection, non-driver assignment, one-driver uniqueness, existing assignment preservation and RLS/restricted-role behaviour. Requires frontend/backend/schema changes and disposable PostgreSQL/PostGIS tests; not implemented in this snapshot.

INCOMING RELEASE VERSION EMS-0001 (preserved)
Team person details no longer expose crew-unit or seat mutation controls or call assignment endpoints. The personnel view shows current unit designation, Driver/Non-driver role and the actual fleet vehicle number joined through the current unit&#x27;s `fleet_vehicle_id`; assignment values are read-only and OPS remains the unit/seat assignment surface. Team adds an independent `can_drive` Yes/No control for field personnel; new staff default to No. EMT, AEMT and paramedic staff can become Drivers when explicitly eligible. The MVO-forced-driver rule is removed from shared unit placement, seat changes, schedule creation/editing and schedule application. `placeCrewMember`, direct seat change and schedule endpoints read the permission under row locks; eligibility changes are serialized against assignment/schedule changes, and the active-driver unique index remains in force. Disabling eligibility is refused while current/future Driver duties exist. Removing a field role also removes the current unit assignment and clears drive eligibility; future scheduled Driver shifts must first be changed.

`UPGRADE_SQL` adds `crew_members.can_drive BOOLEAN NOT NULL DEFAULT FALSE`. On the first run only, it preserves legacy MVO driver eligibility and every current active or future scheduled Driver, while all other staff default to No. A later rerun does not reapply the backfill over administrator choices. No new table is introduced; the existing `crew_members` RLS policy and table-level runtime grants remain the boundary. New tests cover eligible EMT/paramedic Driver use, ineligible placement and seat-change rejection, current/future scheduled eligibility locks, field-role removal, and repeatable migration preservation. Static checks passed in this preparation environment; the PostgreSQL/PostGIS integration test and actual restricted-role/RLS behavior still require CI against a disposable database.

<details>
<summary>Concurrent HANDOFF edits retained — EMS-0003 (overlap 6)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0002 (overlap 7)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
COMMON BASE VERSION (for comparison)
The Team person-details panel currently exposes editable Crewing unit and Seat controls that call the crew/unit assignment API. The owner requires these details to be read-only in Team: show the person&amp;amp;#x27;s current unit, current Driver/Non-driver seat, and the vehicle number assigned to that unit. All crew/unit/seat changes remain in OPS. Add a separate per-employee driving-eligibility flag (for example `can_drive`) that is independent of MVO/EMT/AEMT/paramedic level; an EMT or medic may be eligible to drive. Preserve existing current crew assignments during migration and enforce the eligibility flag in the server-side OPS assignment path, while retaining one-driver-per-unit and existing clinical/certification constraints. Requires a carefully scoped frontend/backend/schema update plus disposable PostgreSQL/PostGIS tests; not included in R17.
&amp;lt;/pre&amp;gt;
&amp;lt;/details&amp;gt;

INCOMING RELEASE VERSION EMS-0002 (preserved)
### 10.22 EMS-0001 backend CI regression — P1, correction prepared in EMS-0002

INCOMING RELEASE VERSION EMS-0003 (preserved)
### 10.22 EMS-0001 backend CI regression — P1, corrected in EMS-0002 [owner report]

The nullable `field_level` update must use explicit PostgreSQL text casts for the repeated `$1` parameter in both `field_level = $1::text` and `CASE WHEN $1::text IS NULL`. The supplied CI log showed the resulting `42P08` in the field-role removal path; the same path caused failures in both `auth-admin.test.js` and `manning.test.js`. The other reported failures were primarily fixture cascades: (a) move the explicitly eligible EMT into Driver when the MVO becomes non-driver so Medic 1 remains available; (b) keep future shifts non-overlapping, test the denied Driver paths at separate times, then delete temporary shifts; (c) use the non-driving MVO for the 403 vehicle-check assertion and the eligible EMT Driver for the 201 assertion; (d) allow vehicle swap/check completion before downstream in-use vehicle assertions. EMS-0002 changes `backend/backend_routes_admin.js`, `backend/server.js` (health marker 16→17), and `backend/tests/auth-admin.test.js`; `manning.test.js` already exercises the field-role-removal path and needs no source change. The owner reports EMS-0002 worked; exact run details were not supplied. Keep backend verification evidence in §9.2/§14 and complete R18 browser/operational acceptance before closing.


### 10.23 Reports response metrics and call drill-down — P1, implemented in EMS-0003; CI/acceptance pending

COMMON BASE VERSION (for comparison)
### 10.22 EMS-0001 backend CI regression — P1, correction prepared in EMS-0002
</pre>
</details>

<details>
<summary>Concurrent HANDOFF edits retained — EMS-0006 (overlap 2)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0004 (overlap 5)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
&amp;lt;details&amp;gt;
&amp;lt;summary&amp;gt;Concurrent HANDOFF edits retained — EMS-0003 (overlap 7)&amp;lt;/summary&amp;gt;

&amp;lt;pre&amp;gt;
CURRENT MAIN VERSION (preserved)
The nullable `field_level` update must use explicit PostgreSQL text casts for the repeated `$1` parameter in both `field_level = $1::text` and `CASE WHEN $1::text IS NULL`. The supplied CI log showed the resulting `42P08` in the field-role removal path; the same path caused failures in both `auth-admin.test.js` and `manning.test.js`. The other reported failures were primarily fixture cascades: (a) move the explicitly eligible EMT into Driver when the MVO becomes non-driver so Medic 1 remains available; (b) keep future shifts non-overlapping, test the denied Driver paths at separate times, then delete temporary shifts; (c) use the non-driving MVO for the 403 vehicle-check assertion and the eligible EMT Driver for the 201 assertion; (d) allow vehicle swap/check completion before downstream in-use vehicle assertions. EMS-0002 changes `backend/backend_routes_admin.js`, `backend/server.js` (health marker 16→17), and `backend/tests/auth-admin.test.js`; `manning.test.js` already exercises the field-role-removal path and needs no source change. Full PostgreSQL/PostGIS tests must pass in GitHub CI before this issue is closed.
&amp;amp;lt;/pre&amp;amp;gt;
&amp;amp;lt;/details&amp;amp;gt;

INCOMING RELEASE VERSION EMS-0003 (preserved)
The pre-R7 Reports API computed intervals from `unit_status_history` and offered aggregate response metrics only; there was no reporter-only per-call timeline. R7 now calculates dispatch from `call_received_at`→`dispatched_at` (with first `unit_assigned` event fallback), turnout from the assignment time→the same unit&amp;amp;#x27;s first `unit_en_route`, travel from that unit&amp;amp;#x27;s en-route→on-scene events, and total response from call received→first on-scene event. `unit_status_history` must not be substituted for the immutable timeline. Missing taps remain NULL. The new `GET /reports/calls/:id/timeline` endpoint is restricted to the REPORTERS role group and tenant-scoped; it omits patient/contact/address/chart/free-text note fields. Reports UI uses shared `--ems-*` theme tokens and adds recent calls with a timeline drill-down. EMS-0003 adds a backend test with deliberately misleading status-history decoys and tests role/tenant isolation, plus a UI interaction test. It introduces no DDL; manifest `requires_database: false`. Full Postgres/PostGIS CI, web Vitest/build, browser Light/Dark and phone QA remain pending; do not close this issue until those pass and the owner accepts the display.

COMMON BASE VERSION (for comparison)
The nullable `field_level` update must use explicit PostgreSQL text casts for the repeated `$1` parameter in both `field_level = $1::text` and `CASE WHEN $1::text IS NULL`. The supplied CI log showed the resulting `42P08` in the field-role removal path; the same path caused failures in both `auth-admin.test.js` and `manning.test.js`. The other reported failures were primarily fixture cascades: (a) move the explicitly eligible EMT into Driver when the MVO becomes non-driver so Medic 1 remains available; (b) keep future shifts non-overlapping, test the denied Driver paths at separate times, then delete temporary shifts; (c) use the non-driving MVO for the 403 vehicle-check assertion and the eligible EMT Driver for the 201 assertion; (d) allow vehicle swap/check completion before downstream in-use vehicle assertions. EMS-0002 changes `backend/backend_routes_admin.js`, `backend/server.js` (health marker 16→17), and `backend/tests/auth-admin.test.js`; `manning.test.js` already exercises the field-role-removal path and needs no source change. Full PostgreSQL/PostGIS tests must pass in GitHub CI before this issue is closed.
&amp;lt;/pre&amp;gt;
&amp;lt;/details&amp;gt;

INCOMING RELEASE VERSION EMS-0004 (preserved)
### 10.24 Audit Trail navigation and semantic theme tokens — P1, implemented in EMS-0004; acceptance pending

INCOMING RELEASE VERSION EMS-0006 (preserved)
### 10.24 Audit Trail navigation and semantic theme tokens — P1, implemented in EMS-0004; EMS-0006 metadata redaction correction prepared, acceptance pending

COMMON BASE VERSION (for comparison)
### 10.24 Audit Trail navigation and semantic theme tokens — P1, implemented in EMS-0004; acceptance pending
</pre>
</details>

<details>
<summary>Concurrent HANDOFF edits retained — EMS-0006 (overlap 3)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
The source already had `GET /audit` and `GET /audit/verify`, restricted to `compliance_officer` and `read_only_auditor`, with tenant RLS, `auditView()` read logging, cursor filtering and hash-chain verification. There was no first-class Audit Trail destination. EMS-0004 adds the web screen/navigation and UI tests without new backend routes or DDL. During R8 review, `reports_console.jsx` and the new Audit console referenced `--ems-*` tokens that were not defined. EMS-0004 adds the missing semantic dark/light tokens while rebasing both stylesheets on the exact post-EMS-0001 payload hashes; this preserves all previously published R17 Team/OPS/Schedule/map/date-time fixes. Future releases must use the post-EMS-0001 hashes recorded in the EMS-0004 manifest and must not use the original `EMS-main.zip` stylesheet versions as a current base. Verify only the two API-authorized roles see the screen; backend role enforcement remains authoritative. Inspect filters/paging, verify-chain results, audit-of-audit reads, metadata-only detail rendering and Light/Dark phone/desktop display. Full Vitest/build/CI/browser checks remain pending. Investigations is retained as demo-only and explicitly labeled; do not treat illustrative cases as live case records.
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0005 (overlap 3)&lt;/summary&gt;

INCOMING RELEASE VERSION EMS-0006 (preserved)
The source already had `GET /audit` and `GET /audit/verify`, restricted to `compliance_officer` and `read_only_auditor`, with tenant RLS, `auditView()` read logging, cursor filtering and hash-chain verification. There was no first-class Audit Trail destination. EMS-0004 adds the web screen/navigation and UI tests without new backend routes or DDL. During R8 review, `reports_console.jsx` and the new Audit console referenced `--ems-*` tokens that were not defined. EMS-0004 adds the missing semantic dark/light tokens while rebasing both stylesheets on the exact post-EMS-0001 payload hashes; this preserves all previously published R17 Team/OPS/Schedule/map/date-time fixes. Future releases must use the post-EMS-0001 hashes recorded in the EMS-0004 manifest and must not use the original `EMS-main.zip` stylesheet versions as a current base. Verify only the two API-authorized roles see the screen; backend role enforcement remains authoritative. Inspect filters/paging, verify-chain results, audit-of-audit reads, metadata-only detail rendering and Light/Dark phone/desktop display. EMS-0006 removes the arbitrary free-text `detail.reason` from display and adds a regression assertion that `detailSummary({ reason: ... })` returns only `Recorded metadata`; this correction is prepared but awaits hosted Vitest/build/CI and owner acceptance. Investigations is retained as demo-only and explicitly labeled; do not treat illustrative cases as live case records.

COMMON BASE VERSION (for comparison)
The source already had `GET /audit` and `GET /audit/verify`, restricted to `compliance_officer` and `read_only_auditor`, with tenant RLS, `auditView()` read logging, cursor filtering and hash-chain verification. There was no first-class Audit Trail destination. EMS-0004 adds the web screen/navigation and UI tests without new backend routes or DDL. During R8 review, `reports_console.jsx` and the new Audit console referenced `--ems-*` tokens that were not defined. EMS-0004 adds the missing semantic dark/light tokens while rebasing both stylesheets on the exact post-EMS-0001 payload hashes; this preserves all previously published R17 Team/OPS/Schedule/map/date-time fixes. Future releases must use the post-EMS-0001 hashes recorded in the EMS-0004 manifest and must not use the original `EMS-main.zip` stylesheet versions as a current base. Verify only the two API-authorized roles see the screen; backend role enforcement remains authoritative. Inspect filters/paging, verify-chain results, audit-of-audit reads, metadata-only detail rendering and Light/Dark phone/desktop display. Full Vitest/build/CI/browser checks remain pending. Investigations is retained as demo-only and explicitly labeled; do not treat illustrative cases as live case records.
</pre>
</details>

<pre>
CURRENT MAIN VERSION (preserved)
&lt;/pre&gt;
&lt;/details&gt;

<details>
<summary>Concurrent HANDOFF edits retained — EMS-0007 (overlap 2)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0006 (overlap 4)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
INCOMING RELEASE VERSION EMS-0005 (preserved)
### 10.25 R7/R8 CI regression evidence — P1, open; exact failing logs not yet available

INCOMING RELEASE VERSION EMS-0006 (preserved)
### 10.25 R7/R8 CI regression evidence — P1, EMS-0006 web-test correction prepared; full acceptance pending

INCOMING RELEASE VERSION EMS-0007 (preserved)
### 10.25 R7/R8 CI regression evidence — P1, EMS-0007 test-order correction prepared; full acceptance pending

COMMON BASE VERSION (for comparison)
### 10.25 R7/R8 CI regression evidence — P1, EMS-0006 web-test correction prepared; full acceptance pending
</pre>
</details>

<details>
<summary>Concurrent HANDOFF edits retained — EMS-0007 (overlap 3)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
COMMON BASE VERSION (for comparison)
### 10.25 R7/R8 CI regression evidence — P1, open; exact failing logs not yet available
&lt;/pre&gt;
&lt;/details&gt;

&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0006 (overlap 5)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
Owner reports that the R7 attempt failed and R8 successfully unzipped but its post-update EMS CI failed. The R7/R8 archive manifests and payload/base hashes audited in §4.0 are internally consistent; R8&amp;amp;#x27;s sequence-4 manifest depends on R7 sequence 3. This does not prove code correctness. The actual failing Actions job, first exception, checked-out SHA, and run numbers were not supplied. Do not guess at an R7/R8 source fix. EMS-0005 installs CI diagnostics that retain backend and web install/test/build logs as 90-day artifacts; retrieve those artifacts, classify the first root exception vs cascade failures, correct the responsible source/test, and require a fresh green full CI run before closing R7/R8.

INCOMING RELEASE VERSION EMS-0006 (preserved)
R7 and R8 were source-published in the prior EMS-0003/0004 releases but were not CI-accepted. EMS CI #35 on the exact EMS-0005 source HEAD `75d3318bb58a88c11a6b9d744eb779474c9eae0d` provides current diagnostic evidence: backend/PostGIS passed; web Vitest failed at `render.test.jsx:777` because the text query `findByText(&amp;quot;Critical&amp;quot;)` matches the expected priority table cell and badge. This is a test assertion defect, not evidence of a Reports runtime defect; production build was not reached. EMS-0006 changes the test to wait for exactly two matches and fixes a separate Audit Trail privacy issue by omitting raw `detail.reason` from rendered summaries with a regression test. The correction is prepared, not run. Require full green backend/PostGIS + web/Vitest + production build on the same EMS-0006 source commit before CI acceptance. R7 metric-definition review and R7/R8 tenant/role/privacy and desktop/phone browser acceptance remain separate gates.

COMMON BASE VERSION (for comparison)
Owner reports that the R7 attempt failed and R8 successfully unzipped but its post-update EMS CI failed. The R7/R8 archive manifests and payload/base hashes audited in §4.0 are internally consistent; R8&amp;#x27;s sequence-4 manifest depends on R7 sequence 3. This does not prove code correctness. The actual failing Actions job, first exception, checked-out SHA, and run numbers were not supplied. Do not guess at an R7/R8 source fix. EMS-0005 installs CI diagnostics that retain backend and web install/test/build logs as 90-day artifacts; retrieve those artifacts, classify the first root exception vs cascade failures, correct the responsible source/test, and require a fresh green full CI run before closing R7/R8.
&lt;/pre&gt;
&lt;/details&gt;

INCOMING RELEASE VERSION EMS-0007 (preserved)
EMS CI #38 on cleanup commit `38c0277c782712a1ba221550cd22fe441464401e` passed backend/PostGIS and failed web Vitest at `render.test.jsx:781`: the test expected `/Medic 8/` before clicking **View timeline**. The test mock supplies `Medic 8` through `GET /reports/calls/:id/timeline`, while the initial Reports summary is a separate endpoint. The component renders `event.unitDesignation` only inside the opened timeline, so the test assertion was premature. EMS-0007 moves the `findByText(/Medic 8/)` assertion until after **View timeline** is clicked and **Call timeline** appears. This is a test-order change, not a Reports component code change. The production build was not reached in CI #38. Require full green backend/PostGIS + web/Vitest + production build on the same published EMS-0007 source before CI acceptance. R7 metric-definition review and R7/R8 tenant/role/privacy and desktop/phone browser acceptance remain separate gates.

COMMON BASE VERSION (for comparison)
R7 and R8 were source-published in the prior EMS-0003/0004 releases but were not CI-accepted. EMS CI #35 on the exact EMS-0005 source HEAD `75d3318bb58a88c11a6b9d744eb779474c9eae0d` provides current diagnostic evidence: backend/PostGIS passed; web Vitest failed at `render.test.jsx:777` because the text query `findByText(&quot;Critical&quot;)` matches the expected priority table cell and badge. This is a test assertion defect, not evidence of a Reports runtime defect; production build was not reached. EMS-0006 changes the test to wait for exactly two matches and fixes a separate Audit Trail privacy issue by omitting raw `detail.reason` from rendered summaries with a regression test. The correction is prepared, not run. Require full green backend/PostGIS + web/Vitest + production build on the same EMS-0006 source commit before CI acceptance. R7 metric-definition review and R7/R8 tenant/role/privacy and desktop/phone browser acceptance remain separate gates.
</pre>
</details>

### 10.26 Candidate tests before production publication — P1, Protocol v3 installed

The installed Protocol-v3 updater validates and stages candidate source, runs the full backend/PostgreSQL 16 + PostGIS suite and web/Vitest + Vite production build before a manifest-required production migration or source publication. It fails closed when any candidate test/build fails. This guard applies to future schema-v3 releases; it does not retroactively repair R7/R8 until the corrected EMS-0007 candidate passes.

### 10.27 Upload inbox and post-update CI event handling — P1, Protocol v3 installed; receipt gate included in EMS-0007

The Protocol-v3 updater filters push diffs to added/copied/modified/renamed direct `uploads/*.zip` paths; a deletion-only push is a successful no-op. Exactly one pending archive is allowed. On successful release publication it deletes the source ZIP from the current inbox tree and writes `uploads/processed/EMS-####.json`; on failure it retains the ZIP and diagnostics. The CI companion previously treated every successful updater workflow run—including deletion-only no-ops—as a reason to start tests. EMS-0007 adds a publication gate requiring a new processed receipt after the updater event head before backend/web jobs run. Therefore cleanup no-ops do not create redundant CI runs, while real published releases still receive post-publication verification. The upload commit is public Git history even after latest-tree deletion; never store secrets or operational data in a release package.

### 10.28 Audit Trail detail may expose arbitrary reason text — P1, EMS-0006 source correction prepared; hosted regression pending

`web/src/consoles/audit_console.jsx` previously appended arbitrary `detail.reason` text to the UI. A free-text reason can contain sensitive identifiers or narrative. EMS-0006 omits the field entirely and adds a regression assertion proving arbitrary reason text produces only the neutral `Recorded metadata` summary. This source/test correction is prepared but not yet run in hosted Vitest/CI. Verify the backend response remains metadata-only and continue using invented audit fixtures only.

COMMON BASE VERSION (for comparison)

</pre>
</details>
## 11. Roadmap

### R6 Dispatch freshness and duplicate-action guard — Phase 1 applied; browser QA open

R6 Phase 1 adds a server-generated `X-Server-Time` response header, exposed through CORS; the Dispatch-only shell tracks `/incidents` and `/units` refreshes, shows the last server sync, flags data older than 30 seconds and displays refresh failures. Identical in-flight incident/unit lifecycle writes are coalesced, and the initiating button/select is temporarily disabled during a pending write. This is client-side protection only; database row locks and uniqueness remain authoritative. The existing Dispatch API helper already throws the server's `{ error }` message and the screen renders it. The R6 update was applied at `dc74f1b`; EMS CI #12 passed. The priority-based BLS/ALS inference remains open for a targeted `dispatch_console.jsx` change; real-browser/phone QA remains pending.

### Current release / near-term

<details>
<summary>Concurrent HANDOFF edits retained — EMS-0006 (overlap 6)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0005 (overlap 4)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
&amp;lt;details&amp;gt;
&amp;lt;summary&amp;gt;Concurrent HANDOFF edits retained — EMS-0004 (overlap 6)&amp;lt;/summary&amp;gt;

&amp;lt;pre&amp;gt;
CURRENT MAIN VERSION (preserved)
&amp;amp;lt;details&amp;amp;gt;
&amp;amp;lt;summary&amp;amp;gt;Concurrent HANDOFF edits retained — EMS-0003 (overlap 8)&amp;amp;lt;/summary&amp;amp;gt;

&amp;amp;lt;pre&amp;amp;gt;
CURRENT MAIN VERSION (preserved)
&amp;amp;amp;lt;details&amp;amp;amp;gt;
&amp;amp;amp;lt;summary&amp;amp;amp;gt;Concurrent HANDOFF edits retained — EMS-0002 (overlap 8)&amp;amp;amp;lt;/summary&amp;amp;amp;gt;

&amp;amp;amp;lt;pre&amp;amp;amp;gt;
CURRENT MAIN VERSION (preserved)
&amp;amp;amp;amp;lt;details&amp;amp;amp;amp;gt;
&amp;amp;amp;amp;lt;summary&amp;amp;amp;amp;gt;Concurrent HANDOFF edits retained — EMS-0001 (overlap 11)&amp;amp;amp;amp;lt;/summary&amp;amp;amp;amp;gt;

INCOMING RELEASE VERSION EMS-0002 (preserved)
**Immediate next step:** install the EMS-0002 protocol-v2.2 companion workflow, upload the CI repair ZIP, and run Update and set up with **Apply update ON**, **database setup OFF** (`requires_database: false`), and both account-reset options OFF. Then verify the backend/PostGIS tests and the full web tests/production build. After CI is green, complete R17 desktop/phone Light/Dark visual QA and R18 personnel/OPS/vehicle/driver acceptance in §9.8. Do not move to R7+ before these owner-prioritized acceptance items are complete unless the owner changes priority.

INCOMING RELEASE VERSION EMS-0003 (preserved)
**Current release:** EMS-0002 backend correction was applied successfully per owner report (“It worked”). The owner then directed the project to continue with the next major improvement, so R7 is being prioritized now even though R17 visual QA and R18 field/OPS operational acceptance remain open. EMS-0003 implements event-based Reports and per-call timeline. Upload its delta through the installed protocol-v2.2 workflow with **Apply update ON**, **database setup OFF** (`requires_database: false`), and both account-reset options OFF. After Update and set up, verify backend/PostGIS tests, web tests and production build. Then complete the R7 and outstanding R17/R18 acceptance matrix in §9.8. R8 is next after R7 acceptance.

INCOMING RELEASE VERSION EMS-0004 (preserved)
**Current release:** EMS-0002 backend correction was applied successfully per owner report (“It worked”). EMS-0003 implements R7 Reports/timeline and remains the next release in the published sequence; no owner confirmation of its deployment/CI acceptance is recorded in this handoff. EMS-0004 implements R8 as a follow-on release sequence 4 / HANDOFF revision 4 and must not be uploaded until the registry has advanced through EMS-0003 sequence 3 / revision 3. If EMS-0003 is not already applied, upload and verify that package first. Then upload EMS-0004 with **Apply update ON**, **database setup OFF** (`requires_database: false`), and both account-reset options OFF. R8 adds an Audit Trail UI over the existing tenant-scoped, role-protected audit endpoints and keeps Investigations demo-only. Verify backend/PostGIS, web tests and production build after each publication; complete the R7, R8 and outstanding R17/R18 acceptance matrix in §9.8.

INCOMING RELEASE VERSION EMS-0005 (preserved)
**Current release:** EMS-0004 / sequence 4 / HANDOFF revision 4 is the latest release the owner reports successfully unzipped. R7 (EMS-0003) must precede it; R8&amp;#x27;s manifest requires previous sequence 3 / HANDOFF revision 3, so successful registry validation is consistent with R7 having been applied. The owner reports R7 failed and R8&amp;#x27;s CI failed; exact job logs/run IDs are not available, and R7/R8 must remain open until the retained failure artifacts are reviewed and a complete backend/PostGIS + web test/build run is green. EMS-0005 is a documentation/pipeline bootstrap (no runtime code, no DDL). It installs the `uploads/` inbox instructions and the full release audit. The Protocol-v3 updater and diagnostic CI workflow are separate companions. Do not advance to R9 feature development until R7/R8 CI root causes are identified and fixed; R17/R18 browser/operational acceptance also remains open.

COMMON BASE VERSION (for comparison)
**Current release:** EMS-0002 backend correction was applied successfully per owner report (“It worked”). EMS-0003 implements R7 Reports/timeline and remains the next release in the published sequence; no owner confirmation of its deployment/CI acceptance is recorded in this handoff. EMS-0004 implements R8 as a follow-on release sequence 4 / HANDOFF revision 4 and must not be uploaded until the registry has advanced through EMS-0003 sequence 3 / revision 3. If EMS-0003 is not already applied, upload and verify that package first. Then upload EMS-0004 with **Apply update ON**, **database setup OFF** (`requires_database: false`), and both account-reset options OFF. R8 adds an Audit Trail UI over the existing tenant-scoped, role-protected audit endpoints and keeps Investigations demo-only. Verify backend/PostGIS, web tests and production build after each publication; complete the R7, R8 and outstanding R17/R18 acceptance matrix in §9.8.
&lt;/pre&gt;
&lt;/details&gt;

COMMON BASE VERSION (for comparison)
**Current release:** EMS-0002 backend correction was applied successfully per owner report (“It worked”). The owner then directed the project to continue with the next major improvement, so R7 is being prioritized now even though R17 visual QA and R18 field/OPS operational acceptance remain open. EMS-0003 implements event-based Reports and per-call timeline. Upload its delta through the installed protocol-v2.2 workflow with **Apply update ON**, **database setup OFF** (`requires_database: false`), and both account-reset options OFF. After Update and set up, verify backend/PostGIS tests, web tests and production build. Then complete the R7 and outstanding R17/R18 acceptance matrix in §9.8. R8 is next after R7 acceptance.
&lt;/pre&gt;
&lt;/details&gt;

COMMON BASE VERSION (for comparison)
**Immediate next step:** install the EMS-0002 protocol-v2.2 companion workflow, upload the CI repair ZIP, and run Update and set up with **Apply update ON**, **database setup OFF** (`requires_database: false`), and both account-reset options OFF. Then verify the backend/PostGIS tests and the full web tests/production build. After CI is green, complete R17 desktop/phone Light/Dark visual QA and R18 personnel/OPS/vehicle/driver acceptance in §9.8. Do not move to R7+ before these owner-prioritized acceptance items are complete unless the owner changes priority.
&lt;/pre&gt;
&lt;/details&gt;

COMMON BASE VERSION (for comparison)
**Owner-prioritized work before moving on to R7+:** R17 and R18 source implementations are included in the prepared combined delta described in the newest §14 entry. First apply the archive through the hardened updater with database setup enabled, then confirm GitHub CI (backend/PostGIS, web tests and production build). After CI, complete the manual acceptance matrix in §9.8 on both desktop and an actual phone, for both Light and Dark themes. Do not mark either requirement complete until the visual and real-database checks pass and the owner accepts the result. Do not start lower-priority roadmap work at the expense of these requirements unless the owner changes priority.
&lt;/pre&gt;
&lt;/details&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
**Owner-prioritized work before moving on to R7+:** (1) finish R17 by correcting every remaining Light-mode issue reported in Team Users/Units/Vehicles/Places, OPS, Schedule date/time selections and map key, and verify Dark-mode regressions; (2) implement R18 so Field Personnel assignment details are read-only in Team, OPS remains the assignment surface, and the employee-level drive-eligibility flag is enforced by the backend. Do not treat the earlier supplemental CSS file as acceptance of R17. Do not start lower-priority roadmap work at the expense of these owner-reported requirements unless the owner changes priority.

INCOMING RELEASE VERSION EMS-0001 (preserved)
**Owner-prioritized work before moving on to R7+:** R17 and R18 source implementations are included in the prepared combined delta described in the newest §14 entry. First apply the archive through the hardened updater with database setup enabled, then confirm GitHub CI (backend/PostGIS, web tests and production build). After CI, complete the manual acceptance matrix in §9.8 on both desktop and an actual phone, for both Light and Dark themes. Do not mark either requirement complete until the visual and real-database checks pass and the owner accepts the result. Do not start lower-priority roadmap work at the expense of these requirements unless the owner changes priority.
&lt;/pre&gt;
&lt;/details&gt;

INCOMING RELEASE VERSION EMS-0006 (preserved)
**Current candidate:** EMS-0006 / sequence 6 / HANDOFF revision 6 is prepared against live main source base `75d3318bb58a88c11a6b9d744eb779474c9eae0d`; it is not yet uploaded/applied. It changes only the R7 Reports test selector, R8 Audit Trail free-text metadata handling and test coverage, the root handoff, project-registry merge signal and per-release documentation. No backend source, database schema, permissions, account-reset behaviour or health marker changes; `requires_database: false`. EMS CI #35 on the EMS-0005 base passed backend/PostGIS but web Vitest failed because “Critical” is deliberately rendered twice and the test queried it singularly; EMS-0006 asserts both. The separate R8 raw `detail.reason` field is omitted and regression-tested. Require full green backend/PostGIS + web/Vitest + production build after EMS-0006 is published. Keep R7/R8 open until CI, timeline metric-definition review, role/tenant/privacy checks and owner desktop/phone Dark/Light acceptance are complete. Only then install Protocol v3 separately; do not advance to R9 feature work before those gates. R17/R18 browser/operational acceptance remains open.

COMMON BASE VERSION (for comparison)
**Current release:** EMS-0004 / sequence 4 / HANDOFF revision 4 is the latest release the owner reports successfully unzipped. R7 (EMS-0003) must precede it; R8&#x27;s manifest requires previous sequence 3 / HANDOFF revision 3, so successful registry validation is consistent with R7 having been applied. The owner reports R7 failed and R8&#x27;s CI failed; exact job logs/run IDs are not available, and R7/R8 must remain open until the retained failure artifacts are reviewed and a complete backend/PostGIS + web test/build run is green. EMS-0005 is a documentation/pipeline bootstrap (no runtime code, no DDL). It installs the `uploads/` inbox instructions and the full release audit. The Protocol-v3 updater and diagnostic CI workflow are separate companions. Do not advance to R9 feature development until R7/R8 CI root causes are identified and fixed; R17/R18 browser/operational acceptance also remains open.
</pre>
</details>
| # | Item | Status / acceptance |
|---|---|---|
| **R2** | Enforce roles on dispatch routes | **Deferred by owner.** Do not implement during current development phase. Revisit before real-data/operational use after agreeing the role matrix and field redaction. |
| **R3** | Complete backend test discovery and add CI | **Complete [owner].** Owner reports backend/PostGIS, web tests and production build passed after the corrected files. Exact test totals not supplied. |
| **R4** | Refresh secondary documentation | **Complete.** `README.md`, `DEPLOYMENT.md`, `backend/README.md` and `HANDOFF.md` applied in commit `847cad8`. |
| **R5** | Harden update pipeline | **Applied [owner].** Corrected archive published in `edd75fd`; owner reports Update and set up and EMS CI passed. Database upgrade behavior remains unverified because setup was unchecked for the no-DDL release. |
| **R6** | Dispatch console reliability UI | **Phase 1 applied** at `dc74f1b`; Update and set up #28 and EMS CI #12 succeeded. Server timestamp + CORS exposure, Dispatch freshness/connection indicator, coalesced identical in-flight writes and temporary locking of the active action control. **Still open:** remove priority-based BLS/ALS inference in `dispatch_console.jsx` and perform browser/phone QA. |
| **R7** | Reports from call timeline | **Source included in EMS-0003; EMS CI #35 backend passed, web test failed at a duplicate-label assertion. EMS-0006 fixes the test selector; hosted verification pending.** Response metrics use call received/dispatched times plus `incident_events` paired with `incident_unit_assignments`; Reports has recent calls and reporter-only per-call timeline, with no PHI/address/narrative fields. Uses semantic theme tokens. No DDL. EMS CI #35 identifies the current web failure as a duplicate-label test query; the Reports runtime is not implicated by that assertion. EMS-0006 corrects the query. Verify backend/PostGIS, web tests/build, tenant/role privacy and real desktop/phone Dark/Light behavior. See §5.8, §7, §9.8, §10.23 and §10.25. |
| **R8** | Audit-trail screen and Investigations decision | **Source included in EMS-0004; EMS-0006 removes arbitrary free-text `detail.reason` from the Audit Trail summary and adds regression coverage. Hosted verification/privacy acceptance pending.** Adds a role-filtered Audit Trail screen for compliance officer/read-only auditor, filters and cursor paging over existing API, chain verification display, detail view and shared Dark/Light semantic tokens. Existing backend route tests cover authorization/tenant isolation/hash verification; new web tests cover the UI. No DDL. EMS-0006 removes the raw `detail.reason` text and adds regression coverage; hosted test and privacy acceptance remain pending. Investigations remains clearly demo-only until a real case-management design exists. |
| **R9** | Realtime decision | Decide managed pub/sub, separate always-on host, or polling plus stale indicator. |
| **R10** | Mutual-aid screen/wiring | Build screen and connect existing grant routes. |
| **R11** | Separate MFA encryption key | Versioned `MFA_ENCRYPTION_KEY` and safe migration. |
| **R12** | Replace public free geo services | Reliable/contracted or self-hosted maps/routing/geocoding; caching and fallback. |
| **R13** | Vehicle-bound location | Vehicle device registration/credentials, vehicle-keyed endpoint and map location. |
| **R14** | Reconcile units when a call frees them | Empty unit becomes out of service and releases its vehicle after completion/cancel/release; fix fixtures. |
| **R15** | Better address matching/intersections/reverse geocoding | Nearest address for dropped pin, intersection/query matching, provider if needed, unresolved-search logging. |
| **R16** | New Call window controls/title contrast | Implemented and visible; verify end-to-end state transitions, draft preservation, title contrast, map resize, focus, z-index, desktop/mobile. |
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0002 (overlap 9)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0001 (overlap 12)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
| **R17** | Light-mode contrast across the application | Supplemental stylesheet and import are present in source snapshot `50fec357...`. **Still open / owner reports incomplete:** correct every affected Team Users/Units/Vehicles/Places surface, OPS field, Schedule Start On/date/time selected state and map key; prefer fixing source theme/component tokens over selector-only overrides where needed. Test both Light and Dark on desktop and an actual phone. Do not call complete until owner acceptance. |
| **R18** | Field Personnel assignment details and driver eligibility | **Not implemented.** Team currently permits crew unit/seat edits; change it to read-only unit + Driver/Non-driver + physical vehicle number. OPS remains the only assignment UI. Add independent per-employee `can_drive` eligibility (EMT/medic may drive when eligible), remove MVO-as-automatic-driver coupling, enforce on all server-side assignment paths, preserve current active driver assignments, and test schema/RLS/one-driver rules on disposable PostgreSQL/PostGIS. See §10.21 and §9.8. |

INCOMING RELEASE VERSION EMS-0001 (preserved)
| **R17** | Light-mode contrast across the application | **Source changes included in prepared combined delta; visual acceptance pending.** Team Users/Units/Vehicles/Places and detail panels, OPS fields/panels, Schedule Start On/date/time fields and selected states, general input/selection contrast, Leaflet controls and map key were changed to semantic theme tokens/explicit Light rules. Verify both Light and Dark on desktop and an actual phone; do not call complete until native picker/map visuals and owner acceptance are recorded. See §10.20 and §9.8. |
| **R18** | Field Personnel assignment details and driver eligibility | **Implementation and DB migration included in prepared combined delta; CI/database acceptance pending.** Team assignment values are read-only (unit, Driver/Non-driver, physical vehicle number); OPS owns crew/seat changes. Add/maintain employee-level `can_drive`, allow eligible EMT/AEMT/paramedic drivers, remove MVO auto-seat coupling, enforce all live/scheduled assignment paths with row locks, preserve legacy current/future drivers in first migration, default others to No and keep one-driver-per-unit. Enable database setup during update; verify tests/RLS on disposable PostgreSQL/PostGIS. See §10.21 and §9.8. |

INCOMING RELEASE VERSION EMS-0002 (preserved)
| **R17** | Light-mode contrast across the application | **Source changes published in EMS-0001; visual acceptance pending.** Team Users/Units/Vehicles/Places and detail panels, OPS fields/panels, Schedule Start On/date/time fields and selected states, general input/selection contrast, Leaflet controls and map key were changed to semantic theme tokens/explicit Light rules. Verify both themes on desktop and an actual phone; do not close until native picker/map visuals and owner acceptance are recorded. See §10.20 and §9.8. |
| **R18** | Field Personnel assignment details and driver eligibility | **Source and database migration published in EMS-0001; EMS-0002 backend correction applied per owner report.** Team assignment values are read-only (unit, Driver/Non-driver, physical vehicle number); OPS owns crew/seat changes. Employee-level `can_drive` allows eligible EMT/AEMT/paramedic drivers, while the server rejects ineligible live/scheduled driver assignments. Owner reports EMS-0002 worked; exact CI run/commit/test totals were not supplied. Complete R18 end-to-end OPS/personnel acceptance and retain all role/RLS tests. See §10.21, §10.22 and §9.8. |

COMMON BASE VERSION (for comparison)
| **R17** | Light-mode contrast across the application | **Source changes included in prepared combined delta; visual acceptance pending.** Team Users/Units/Vehicles/Places and detail panels, OPS fields/panels, Schedule Start On/date/time fields and selected states, general input/selection contrast, Leaflet controls and map key were changed to semantic theme tokens/explicit Light rules. Verify both Light and Dark on desktop and an actual phone; do not call complete until native picker/map visuals and owner acceptance are recorded. See §10.20 and §9.8. |
| **R18** | Field Personnel assignment details and driver eligibility | **Implementation and DB migration included in prepared combined delta; CI/database acceptance pending.** Team assignment values are read-only (unit, Driver/Non-driver, physical vehicle number); OPS owns crew/seat changes. Add/maintain employee-level `can_drive`, allow eligible EMT/AEMT/paramedic drivers, remove MVO auto-seat coupling, enforce all live/scheduled assignment paths with row locks, preserve legacy current/future drivers in first migration, default others to No and keep one-driver-per-unit. Enable database setup during update; verify tests/RLS on disposable PostgreSQL/PostGIS. See §10.21 and §9.8. |
</pre>
</details>

COMMON BASE VERSION (for comparison)
| **R17** | Light-mode contrast across the application | Existing Dark/Light preference remains browser-local. This delta adds hex-aware Team/OPS surface overrides, clearer date/time and selected-choice styling, focus indicators, and readable map controls/legend. Desktop/phone QA remains pending; cross-device preference sync is future work. |
| **R18** | Field Personnel assignment details and driver eligibility | Team should display the current unit, assigned seat/role and assigned vehicle number read-only; assignment changes remain in OPS. Add a separate per-employee `can_drive` eligibility independent of EMT/AEMT/paramedic/MVO level, preserve existing assignments during migration, and enforce eligibility server-side when assigning a Driver seat. Not implemented in the R17 package; requires targeted frontend/backend/schema change and PostgreSQL/PostGIS tests. |
</pre>
</details>

### Later — only after patient-data readiness gates

Patient-field encryption and key management; signature capture/secure object storage; controlled-substance chain of custody; protocol-document workflows; remaining ePCR schema/workflow gaps; hospital pre-notification; billing/RCM; advanced analytics; certified NEMSIS export/validation; field PWA; facility/partner portal; NG911/EIDO; BAA-capable hosting; independent penetration test; security/compliance readiness and operational validation. None of this roadmap means the current system is approved for real data.

## 12. Architecture Decisions and Lessons to Preserve

1. Tenant isolation is enforced by database RLS, not frontend filtering.
2. The database is authoritative for user/company/role state on every request.
3. Sign-in is password + mandatory authenticator code; platform admins use a separate session.
4. Audit, status history, chart amendments, unit checks and call events are append-only for the runtime role.
5. Platform admins manage companies/accounts but cannot read calls/charts.
6. A unit is a crewed team; a fleet vehicle is the physical ambulance. Vehicle assignment follows crew in OPS.
7. Later DDL belongs in `UPGRADE_SQL` to fit the update workflow.
8. Vercel currently uses polling; do not assume Socket.IO is active there.
9. Use identical account-safe wording for authentication failures.
10. `/api/health` uses a manually bumped source build marker; it was **14** at application-source baseline `9c2d989`. R6 Phase 1 updates it to **15** (applied in `dc74f1b`). Do not bump for CSS-only, docs/tests/CI-only changes. EMS-0001 brought the source marker to 16; EMS-0002 fixes a runtime backend SQL path and raises it to 17; EMS-0003 adds the runtime Reports API and raises it to 18.
11. Public map/geocoding/routing services are an interim cost choice, not production guarantees.
12. Dispatch queues are bounded panes; retain compact, scannable layout and visible safety hints.
13. Manual map pinning is intentional because no geocoder knows every address.
14. Do not change dispatch permissions during development; revisit before real-data use.
15. Eventual real patient/staff support is a goal; invented data only remains mandatory until readiness is proven and approved.

Lessons:

- A build based on an older snapshot previously erased completed work. Always start from `main` HEAD and compare every outgoing file.
- The November 8 manual rollback reverted more than the intended commit range. Owner does not remember why; cause remains unknown.
- A test command can omit a file; verify discovery, not only pass counts.
- A status document must cite commit and test evidence. Do not call a mock/proposal implemented.
- Real PostgreSQL/PostGIS is necessary for RLS, grants, transactions and race tests.
- Very large console files should receive targeted edits, not wholesale rewrites.
- A green health endpoint does not prove schema readiness or end-to-end dispatch.
- jsdom does not prove layout, z-index, overflow, focus or touch geometry.
- Map widgets create stacking contexts; keep map layers below dialogs/sheets.
- A broad geographic bias is not a local search; use a small `span` for nearby lookup.

## 13. Open Questions for the Owner

1. Which environment variable names are configured in Vercel/GitHub—especially `GEOCODE_ENABLED`, `ALLOWED_ORIGIN` and `VITE_TOMTOM_KEY`? Do not request secret values.
2. Should the public repository remain public given the long-term patient-data goal? No secrets or real data belong in it either way.
3. Is polling (currently about 10 seconds for Dispatch/Field) acceptable, or is true realtime push required (R9)?
4. Does the owner want informative commit messages for each GitHub upload/workflow run?
5. Should a crewed unit without an assigned vehicle be prevented from going in service? This affects scheduled crewing and needs an owner decision.
6. Is there an `AGENTS.md` outside the repository to merge into these rules? None was present in the last repository review.
7. R18 staffing behavior is specified by the owner: Team assignment details are read-only; OPS remains the assignment surface; driver eligibility is a separate per-employee setting independent of clinical level. No further product decision is currently required, but preserve existing assignments and enforce the new eligibility server-side.

Resolved 2026-12-04:

- November 8 rollback cause: unknown; owner does not remember.
- Long-term product goal: support real patient/staff information eventually; current environment is not approved and must use invented data only.
- Dispatch permission changes: deferred during development; no final permission matrix approved.

## 14. Status Log (newest first)

| Date | Commit / status | Entry |
|---|---|---|
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0006 (overlap 7)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0005 (overlap 5)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
&amp;lt;details&amp;gt;
&amp;lt;summary&amp;gt;Concurrent HANDOFF edits retained — EMS-0004 (overlap 7)&amp;lt;/summary&amp;gt;

&amp;lt;pre&amp;gt;
CURRENT MAIN VERSION (preserved)
&amp;amp;lt;details&amp;amp;gt;
&amp;amp;lt;summary&amp;amp;gt;Concurrent HANDOFF edits retained — EMS-0003 (overlap 9)&amp;amp;lt;/summary&amp;amp;gt;

&amp;amp;lt;pre&amp;amp;gt;
CURRENT MAIN VERSION (preserved)
&amp;amp;amp;lt;details&amp;amp;amp;gt;
&amp;amp;amp;lt;summary&amp;amp;amp;gt;Concurrent HANDOFF edits retained — EMS-0002 (overlap 10)&amp;amp;amp;lt;/summary&amp;amp;amp;gt;

&amp;amp;amp;lt;pre&amp;amp;amp;gt;
CURRENT MAIN VERSION (preserved)
| 2026-12-05 | **Update protocol v2.1 conflict-preserving HANDOFF reconciliation [workflow]** | Replaces the protocol-v2 hard-stop on overlapping HANDOFF edits. The updater strips/recreates the machine metadata marker separately; clean changes merge normally; overlapping edits are retained in escaped collapsible blocks showing current `main`, incoming release and common base. Source-target SHA-256 protection, database-before-source ordering and no-partial-write validation remain unchanged. The installed workflow companion must be updated once; the existing EMS-0001 archive can then be rerun without rebuilding or reuploading it. Synthetic conflict and clean-merge validator tests passed locally; live Actions/PostGIS CI remains to be confirmed. |
&amp;amp;amp;amp;lt;details&amp;amp;amp;amp;gt;
&amp;amp;amp;amp;lt;summary&amp;amp;amp;amp;gt;Concurrent HANDOFF edits retained — EMS-0001 (overlap 13)&amp;amp;amp;amp;lt;/summary&amp;amp;amp;amp;gt;

&amp;amp;amp;amp;lt;pre&amp;amp;amp;amp;gt;
CURRENT MAIN VERSION (preserved)
| 2026-12-04 | **Handoff reproducibility/repository-retrieval update prepared** (source snapshot `50fec357067d6039f3c67beef1a54782f7abdbcf`) | Owner supplied the current `EMS-main.zip` once so the complete 97-file/109-entry source snapshot could be inspected. The archive comment supplies the full source marker; archive SHA-256 `44de4366b3104db58db6a3efb767b976b2e7a785bd87d3c4448f1b5991958c9b`; no `.git` metadata. Updated this handoff with public-source retrieval fallback ladder (clone → API/codeload at full SHA → raw files/commit diff), explicit no-repeat-owner-ZIP rule, mandatory documentation checklist, exact Node 26 + PostGIS 16-3.4 CI-equivalent commands, destructive-test warnings, migration/upgrade verification, file-level Team/OPS/backend map, and R17/R18 acceptance matrix. Snapshot source includes the R17 CSS import and stylesheet; R17 remains open because the owner reports incomplete Light mode. R18 remains unimplemented. Verification in this assistant environment: backend JavaScript `node --check` passed for all backend `.js` files. Full npm install/web tests/build were not completed: environment Node `v22.16.0` / npm `10.9.2`, web `npm ci` timed out with dependency engine warnings, and Docker/psql/pg_isready are unavailable; no backend PostGIS tests, web tests, production build or live branch/API check are claimed. Last CI evidence remains EMS CI #12 on `dc74f1b`, not this `50fec357` snapshot. |
| 2026-12-04 | **R17 Light-mode contrast delta prepared** (base `dc74f1b60f938eb10756f62cf91b4b588fbff18c`) | Adds `web/src/appearance_light_fixes.css` after existing `appearance.css` and imports it in `web/src/main.jsx`. Overrides missed inline hex color values used by Team expanded detail panels and OPS surfaces/fields; strengthens date/time input contrast, dropdown options, selected schedule/date/time states and keyboard focus; lightens Leaflet controls and app map-legend containers without changing map tiles or marker colors. Includes updated root handoff. No DDL, API or health marker change. ZIP manifest/member/CRC validation performed locally; repository CI/build and desktop/phone visual QA remain pending after owner upload. Field Personnel read-only assignment display and independent driver-eligibility enforcement are recorded as R18 and are not included in this CSS-only package. |

INCOMING RELEASE VERSION EMS-0001 (preserved)

INCOMING RELEASE VERSION EMS-0002 (preserved)

INCOMING RELEASE VERSION EMS-0003 (preserved)

INCOMING RELEASE VERSION EMS-0004 (preserved)

INCOMING RELEASE VERSION EMS-0005 (preserved)

INCOMING RELEASE VERSION EMS-0006 (preserved)
| 2026-12-06 | **EMS-0006 R7/R8 CI + Audit Trail privacy correction prepared** (provenance HEAD `75d3318bb58a88c11a6b9d744eb779474c9eae0d`; sequence 5→6; HANDOFF 5→6; no DDL) | Corrects the Reports render test at `web/src/__tests__/render.test.jsx` to assert exactly two visible `Critical` matches (priority cell + badge), resolving EMS CI #35&#x27;s duplicate-text query error without changing Reports UI. Removes rendering of arbitrary `detail.reason` from `web/src/consoles/audit_console.jsx` and adds a synthetic regression test in `web/src/__tests__/audit_console.test.jsx`. Updates `.ems-project.json` via `merge_current`, the root HANDOFF and `releases/EMS-0006/` release/verification records. Source target SHA-256 preconditions were derived from the exact EMS-0003/0004 chain; EMS-0005 did not change these application targets. `requires_database: false`; no backend, DDL, health marker, permissions or account reset changes. Local Vitest, full backend/PostGIS suite, production build, live Actions and browser QA are not run in this environment; hosted CI after publication is the acceptance gate.
| 2026-12-06 | **EMS-0005 applied [GitHub]** — `75d3318bb58a88c11a6b9d744eb779474c9eae0d` (parent `4324c06e0e89f42a43f1bdff1ff600abf2117caa`) | `.ems-project.json` records EMS-0005 / sequence 5 / HANDOFF revision 5 as applied, `requires_database: false`, `database_upgrade: not_required`, Protocol-v2 registry merge. The commit contains release-history/inbox housekeeping and documentation/registry only; no application runtime source or DDL changed. EMS CI #35 on this HEAD: backend/PostGIS passed; web tests failed at `render.test.jsx:777` because `findByText(&quot;Critical&quot;)` matched two intended elements; production build was not reached. This is the evidence addressed by EMS-0006.
</pre>
</details>
| 2026-12-06 | **Protocol-v3 security/reliability pass [prepared]** | Added `persist-credentials: false` to updater and CI checkouts so npm scripts/tests/build do not inherit a GitHub token from the checkout. The write token is scoped to the final publication step only. Added two remote-main HEAD guards: after all candidate tests/build and before production migration, and again immediately before source push. These checks reduce accidental database-ahead-of-code and non-fast-forward publication risks; a very small race remains during the production migration window, so database changes must still be additive/backward-compatible. Static workflow syntax and synthetic validator checks are required before installation; no live GitHub run has tested these guards yet. |
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0007 (overlap 4)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
| 2026-12-06 | **EMS-0005 pipeline audit / versioned inbox bootstrap prepared** (source provenance `a960272ffc316bddb526da90ece57e8db0dd4938`; current live main SHA not independently resolved) | Owner reports R7 failed and R8 unzipped but post-update CI failed. Mechanically inspected EMS-0001/R17-R18 through EMS-0004/R8 manifests and payload/base hashes. R7 source-target base hashes match the EMS-0002 chain; R8 target bases match R7 HANDOFF revision3 and the published post-EMS-0001 appearance stylesheets. R8&amp;#x27;s required previous sequence3 makes R7 publication strongly consistent with the owner-reported R8 unpack, but exact GitHub commits/run/CI logs are absent. The audit records the failure cause as unknown and flags arbitrary `detail.reason` rendering in the R8 Audit console for privacy review. EMS-0005 is a no-DDL documentation/pipeline bootstrap: updates this HANDOFF, README, DEPLOYMENT and `.gitignore`; creates `uploads/README.md` and `docs/EMS_RELEASE_AUDIT_2026-12-06.md`; advances registry to release5/HANDOFF revision5 via `merge_current`. Prepared CI companion captures backend/web install/test/build logs as 90-day artifacts; Protocol-v3 updater companion uses versioned filenames in `uploads/`, auto-triggers on push, records package/main SHA, preflights all candidate tests/build before production DB/source publish, stores receipts and retains failure packages/logs; deletion-only inbox pushes are ignored as successful no-op events. The updater and CI checkout actions set `persist-credentials: false`; the write token is scoped to the final source-publish step, and the updater checks remote `main` before production database work and again before source publication. Local verification: the exact EMS-0005 bootstrap archive passed the v2.2 validator in a synthetic EMS-0004 Git checkout and staged seven payloads (sequence 4→5, HANDOFF 4→5, no DDL); v3 YAML parsed, 14 updater/7 CI/8 v2.2 shell blocks passed `bash -n`, and 3 v3/2 v2.2 Python heredocs compiled; a synthetic v3 EMS-0006 package passed, a changed README target was rejected before writes, a new inbox ZIP was identified by name/SHA, and a deletion-only event was a successful no-op. `node --check` passed all 41 backend `.js` files; TypeScript parsing passed 19 web JSX/TSX files; PostCSS parsed both theme stylesheets. Full Postgres/PostGIS tests, full Vitest/build, live GitHub Actions, production migration and browser QA are not run here (Node 22.16, no Docker/PostGIS or installed npm dependencies). Live GitHub run, R7/R8 CI root cause and current main SHA remain unverified. Install CI companion, apply EMS-0005 via current schema-v2 updater once, then install Protocol v3; do not proceed to R9 until R7/R8 are green. |
&lt;/pre&gt;
&lt;/details&gt;

INCOMING RELEASE VERSION EMS-0007 (preserved)
| 2026-12-07 | **EMS-0007 R7 timeline-test ordering and Protocol-v3 CI receipt-gate correction prepared** (source provenance `e54845cafb10c647287bf8a398b4d142256401da`; no DDL; sequence 6→7; HANDOFF revision 6→7) | Moves the Reports render test’s `Medic 8` assertion until after the test opens **View timeline** and waits for **Call timeline**; no Reports UI component change. Adds a receipt-gated EMS CI workflow companion as a separate protected workflow replacement: after successful `Update and set up`, post-publication CI jobs run only when a new `uploads/processed/EMS-####.json` receipt exists after the updater event SHA, preventing deletion-only/no-op cleanup from triggering tests. Refreshes `uploads/README.md`, documents Protocol-v3 as installed, retires the legacy intake bridge as a required precondition, records why the wrongly uploaded workflow-kit ZIP failed schema-v3 validation, and updates the verified failure evidence. `.ems-project.json` uses the exact `merge_current` signal; Protocol v3 advances `update_protocol_version` to 3 while preserving runtime registry data. Manifest declares `requires_database: false`; no backend/runtime, SQL/DDL, permissions, account resets or health-marker changes. Changed release payloads: `HANDOFF.md`, `.ems-project.json`, `web/src/__tests__/render.test.jsx`, `uploads/README.md`, `releases/EMS-0007/CHANGELOG.md`, `releases/EMS-0007/RELEASE-AUDIT.md`, `releases/EMS-0007/release-manifest.json`; the CI workflow is installed separately at `.github/workflows/ci.yml` before this archive is uploaded. The legacy `.github/workflows/uploads-intake.yml` must be deleted before upload so it cannot compete with Protocol v3. Local manifest/hash/ZIP validation and YAML/shell checks are performed; full hosted backend/PostGIS tests, full Vitest suite, Vite build, live GitHub Actions and browser QA remain unverified until the candidate executes on GitHub. |
| 2026-12-06 | **EMS-0005 pipeline audit / versioned inbox bootstrap prepared** (source provenance `a960272ffc316bddb526da90ece57e8db0dd4938`; current live main SHA not independently resolved) | Owner reports R7 failed and R8 unzipped but post-update CI failed. Mechanically inspected EMS-0001/R17-R18 through EMS-0004/R8 manifests and payload/base hashes. R7 source-target base hashes match the EMS-0002 chain; R8 target bases match R7 HANDOFF revision3 and the published post-EMS-0001 appearance stylesheets. R8&#x27;s required previous sequence3 makes R7 publication strongly consistent with the owner-reported R8 unpack, but exact GitHub commits/run/CI logs are absent. The audit records the failure cause as unknown and flags arbitrary `detail.reason` rendering in the R8 Audit console for privacy review. EMS-0005 is a no-DDL documentation/pipeline bootstrap: updates this HANDOFF, README, DEPLOYMENT and `.gitignore`; creates `uploads/README.md` and `docs/EMS_RELEASE_AUDIT_2026-12-06.md`; advances registry to release5/HANDOFF revision5 via `merge_current`. Prepared CI companion captures backend/web install/test/build logs as 90-day artifacts; Protocol-v3 updater companion uses versioned filenames in `uploads/`, auto-triggers on push, records package/main SHA, preflights all candidate tests/build before production DB/source publish, stores receipts and retains failure packages/logs; deletion-only inbox pushes are ignored as successful no-op events. The updater and CI checkout actions set `persist-credentials: false`; the write token is scoped to the final source-publish step, and the updater checks remote `main` before production database work and again before source publication. Local verification: the exact EMS-0005 bootstrap archive passed the v2.2 validator in a synthetic EMS-0004 Git checkout and staged seven payloads (sequence 4→5, HANDOFF 4→5, no DDL); v3 YAML parsed, 14 updater/7 CI/8 v2.2 shell blocks passed `bash -n`, and 3 v3/2 v2.2 Python heredocs compiled; a synthetic v3 EMS-0006 package passed, a changed README target was rejected before writes, a new inbox ZIP was identified by name/SHA, and a deletion-only event was a successful no-op. `node --check` passed all 41 backend `.js` files; TypeScript parsing passed 19 web JSX/TSX files; PostCSS parsed both theme stylesheets. Full Postgres/PostGIS tests, full Vitest/build, live GitHub Actions, production migration and browser QA are not run here (Node 22.16, no Docker/PostGIS or installed npm dependencies). Live GitHub run, R7/R8 CI root cause and current main SHA remain unverified. Install CI companion, apply EMS-0005 via current schema-v2 updater once, then install Protocol v3; do not proceed to R9 until R7/R8 are green. |

COMMON BASE VERSION (for comparison)
| 2026-12-06 | **EMS-0005 pipeline audit / versioned inbox bootstrap prepared** (source provenance `a960272ffc316bddb526da90ece57e8db0dd4938`; current live main SHA not independently resolved) | Owner reports R7 failed and R8 unzipped but post-update CI failed. Mechanically inspected EMS-0001/R17-R18 through EMS-0004/R8 manifests and payload/base hashes. R7 source-target base hashes match the EMS-0002 chain; R8 target bases match R7 HANDOFF revision3 and the published post-EMS-0001 appearance stylesheets. R8&#x27;s required previous sequence3 makes R7 publication strongly consistent with the owner-reported R8 unpack, but exact GitHub commits/run/CI logs are absent. The audit records the failure cause as unknown and flags arbitrary `detail.reason` rendering in the R8 Audit console for privacy review. EMS-0005 is a no-DDL documentation/pipeline bootstrap: updates this HANDOFF, README, DEPLOYMENT and `.gitignore`; creates `uploads/README.md` and `docs/EMS_RELEASE_AUDIT_2026-12-06.md`; advances registry to release5/HANDOFF revision5 via `merge_current`. Prepared CI companion captures backend/web install/test/build logs as 90-day artifacts; Protocol-v3 updater companion uses versioned filenames in `uploads/`, auto-triggers on push, records package/main SHA, preflights all candidate tests/build before production DB/source publish, stores receipts and retains failure packages/logs; deletion-only inbox pushes are ignored as successful no-op events. The updater and CI checkout actions set `persist-credentials: false`; the write token is scoped to the final source-publish step, and the updater checks remote `main` before production database work and again before source publication. Local verification: the exact EMS-0005 bootstrap archive passed the v2.2 validator in a synthetic EMS-0004 Git checkout and staged seven payloads (sequence 4→5, HANDOFF 4→5, no DDL); v3 YAML parsed, 14 updater/7 CI/8 v2.2 shell blocks passed `bash -n`, and 3 v3/2 v2.2 Python heredocs compiled; a synthetic v3 EMS-0006 package passed, a changed README target was rejected before writes, a new inbox ZIP was identified by name/SHA, and a deletion-only event was a successful no-op. `node --check` passed all 41 backend `.js` files; TypeScript parsing passed 19 web JSX/TSX files; PostCSS parsed both theme stylesheets. Full Postgres/PostGIS tests, full Vitest/build, live GitHub Actions, production migration and browser QA are not run here (Node 22.16, no Docker/PostGIS or installed npm dependencies). Live GitHub run, R7/R8 CI root cause and current main SHA remain unverified. Install CI companion, apply EMS-0005 via current schema-v2 updater once, then install Protocol v3; do not proceed to R9 until R7/R8 are green. |
</pre>
</details>
| 2026-12-06 | **EMS-0004 R8 Audit Trail delta prepared** (source provenance base `a960272ffc316bddb526da90ece57e8db0dd4938`; no DDL; follow-on after EMS-0003) | Adds `web/src/consoles/audit_console.jsx` as a compliance/read-only-auditor-only Audit Trail screen, uses the existing `GET /audit` and `GET /audit/verify` endpoints, supports table/action/actor/record filters and cursor paging (100 newest-first), displays chain verification results and uses allowlisted audit detail summaries only. Adds the Audit Trail nav entry in `web/src/App.jsx`; keeps Compliance → Investigations demo-only and labels it as such with an explicit not-live/not-saved warning. Rebases both stylesheet payloads on the exact post-EMS-0001 R17/R18 versions (base SHA-256 `93f88f8590bd…` for `appearance.css` and `40dd4a885db1…` for `appearance_light_fixes.css`), preserving every published Team/OPS/Schedule/map selector and date/time correction. Adds only the missing semantic `--ems-*` tokens needed by R7 Reports and the new Audit Trail; do not replace these files with the pre-EMS-0001 snapshot. Adds `web/src/__tests__/audit_console.test.jsx` for metadata load, filters, cursor paging, chain verification, error behavior, safe details, query-string redaction and URL query construction. Changed repository files: `README.md`, `web/src/App.jsx`, `web/src/consoles/audit_console.jsx` (create), `web/src/consoles/compliance_console.jsx`, `web/src/appearance.css`, `web/src/appearance_light_fixes.css`, `web/src/__tests__/audit_console.test.jsx` (create), `HANDOFF.md`; `.ems-project.json` is a v2.2 `merge_current` signal. Release EMS-0004 / sequence 4 / HANDOFF revision 4 / previous sequence 3 / `requires_database: false`. It must be applied after EMS-0003 advances the registry to sequence 3 / revision 3. Static TypeScript `transpileModule` JSX parser checks passed for App, AuditConsole, ComplianceConsole and the new tests; both CSS files have balanced braces. Vitest, Vite build, live GitHub CI, backend/PostGIS suite and real-browser Light/Dark/phone QA have not run in this environment. No backend route, database schema, RLS, permission or health-marker changes. Decision for this release: retain Investigations only in demo mode; do not portray sample cases as live investigations until a separate case model/workflow/authorization design is approved. |
</pre>
</details>
| 2026-12-05 | **EMS-0003 R7 Reports/timeline delta prepared** (provenance base `a960272ffc316bddb526da90ece57e8db0dd4938`; no DDL) | Replaces `backend/backend_routes_reports.js` response calculations with event-ledger-based dispatch/turnout/travel/response intervals paired to `incident_unit_assignments`; adds reporter-only tenant-scoped `GET /reports/calls/:id/timeline`; returns recent calls from `/reports/response` without patient/contact/address/chart/note fields. Rebuilds `web/src/consoles/reports_console.jsx` around shared `--ems-*` theme tokens and adds recent-call timeline drilldown. Adds integration coverage proving incident events beat deliberately misleading `unit_status_history` timestamps, plus reporter role/tenant/privacy checks; adds render test for the timeline interaction. Bumps health marker 17 → 18. Files: `backend/backend_routes_reports.js`, `backend/server.js`, `backend/tests/auth-admin.test.js`, `web/src/consoles/reports_console.jsx`, `web/src/__tests__/render.test.jsx`, `HANDOFF.md`; `.ems-project.json` is a v2.2 `merge_current` signal. Manifest: EMS-0003 / sequence 3 / HANDOFF revision 3 / `requires_database: false`. Static backend syntax checks and TypeScript JSX parse checks passed. Full PostgreSQL/PostGIS backend tests, Vitest, Vite build, live GitHub CI and real-browser desktop/phone QA have not run in this environment. The Reports timeline intentionally omits patient identifiers, scene/destination addresses, chart data, free-text notes and override reasons. |
| 2026-12-05 | **EMS-0002 backend correction applied [owner report]** | Owner confirmed the EMS-0002 delivery “worked” after the previous 92-test backend CI regression. The correction typed nullable `field_level` parameters explicitly as PostgreSQL `text`, updated R18 staffing test handoff/vehicle assertions and schedule fixtures, and raised health marker 16 → 17. Exact successful update commit, Actions run number and test totals were not provided; do not invent them. The last run with explicit number/SHA retained in the log is EMS CI #12 on `dc74f1b`. |
</pre>
</details>
| 2026-12-05 | **EMS-0002 backend CI correction prepared** (base `a960272ffc316bddb526da90ece57e8db0dd4938`; no DDL) | Fixes PostgreSQL `42P08` in the field-role removal/update path by explicitly typing the nullable parameter as `text` in both references. Corrects R18 test fixtures: moves the explicitly eligible EMT into the Driver seat after demoting the MVO; uses non-overlapping future shifts and deletes both temporary shifts; asserts the non-driving MVO is forbidden from vehicle checks while the eligible EMT Driver succeeds; permits the vehicle swap test to complete before downstream checks. Bumps health marker 16 → 17. Files: `HANDOFF.md`, `.ems-project.json` (runtime merge signal), `backend/backend_routes_admin.js`, `backend/server.js`, `backend/tests/auth-admin.test.js`; archive control members are `.ems-update-manifest.json` and `.ems-handoff-base.md`. Manifest: EMS-0002 / sequence 2 / HANDOFF revision 2 / `requires_database: false`. Local `node --check` passed for all backend `.js` files, including every backend test script; this is syntax validation, not execution of the tests. Protocol v2.2 workflow YAML, all embedded Bash syntax blocks, both embedded Python blocks, and the schema-v2 synthetic `merge_current` test passed. The actual EMS-0002 archive was also applied by the exact v2.2 validator in a synthetic Git checkout with a deliberately overlapping HANDOFF edit: it validated all five repository payload files, retained one collapsible side-by-side conflict block, advanced the project registry to EMS-0002/revision 2, and recorded `requires_database: false`. A separate changed-source negative control rejected before writes. PostgreSQL/PostGIS integration tests and full GitHub CI have not rerun yet. |
| 2026-12-05 | **EMS CI backend failure [owner/GitHub]** — source `a960272ffc316bddb526da90ece57e8db0dd4938` | Owner supplied backend Actions log archive `logs_128458325609.zip`. Backend test job: 92 total, 83 passed, 9 failed. First root exception: PostgreSQL `42P08` at `backend/backend_routes_admin.js` while `$1` was both assigned to `field_level` and tested for `NULL` in a `CASE`. Other failures included the driver handoff/check test and future-shift fixture; chart, report, and vehicle-in-use failures were downstream cascades. The log&#x27;s `workflow_run` event condition shows the preceding Update and set up workflow concluded successfully; this CI run therefore verifies that EMS-0001 source was published after its database step. Do not treat this backend CI as green. |
| 2026-12-05 | **Update protocol v2.2 registry-merge companion prepared** | Extends the installed v2.1 workflow with `project_registry.mode=merge_current`. The updater preserves the current checked-out `.ems-project.json`, validates the current release/HANDOFF marker pair, advances only release sequence/ID and HANDOFF revision, and then records the precise `main` SHA/timestamps. The project registry is runtime-generated metadata, so it is no longer required to match an unknowable timestamp-sensitive prepared hash; all application source targets still require exact base SHA-256 matches. YAML parse, all Bash syntax blocks, both embedded Python blocks, synthetic registry merge and negative source-hash protection passed. One-time workflow replacement is needed before the EMS-0002 archive. Live GitHub Actions verification remains pending. |
</pre>
</details>
| 2026-12-05 | **Update protocol v2 / project identity bootstrap prepared** | Replaces blanket stale-HANDOFF path rejection with a safe Git three-way merge (base/current/incoming), adds stable project identity `n0nam3-bot/EMS`, monotonic EMS release IDs/sequences, HANDOFF revisions, exact payload SHA-256 and base-file SHA-256 checks, and a persistent `.ems-project.json` registry. The first tracked source release is `EMS-0001` / sequence 1 / HANDOFF revision 1; subsequent releases must be EMS-0002, EMS-0003, ... and increment HANDOFF revision. The replacement workflow is a separate companion because `.github/workflows/*` is intentionally protected from routine ZIP updates. The combined R17/R18 archive is prepared as the bootstrap release and still requires a database upgrade. This pipeline update is prepared, not installed/applied; install the companion workflow before uploading/running the v2 archive. Five synthetic local-Git validator scenarios passed: disjoint HANDOFF merge with unrelated HEAD, separately pre-published target-HANDOFF bootstrap recovery, overlapping HANDOFF conflict rejection without partial writes, changed source-target SHA rejection without partial writes, and release replay rejection. YAML parsing, all workflow Bash blocks (`bash -n`), embedded Python compilation and exact embedded/standalone validator equivalence passed. Live GitHub Actions execution and PostGIS CI remain pending. |
| 2026-12-04 | **Update protocol v2 / EMS-0001 bootstrap prepared; companion workflow required** | Replaces the schema-v1 blanket HANDOFF stale check with a base/current/incoming Git three-way merge; adds stable project identity `n0nam3-bot/EMS`, monotonic EMS release IDs/sequences, HANDOFF revisions, exact payload/base SHA-256 checks and persistent `.ems-project.json`. The first tracked source release is `EMS-0001` / sequence 1 / HANDOFF revision 1; later releases increment both counters. The v2 updater resolves full current `main` HEAD at execution time, logs it even if later validation fails, and treats the base SHA as provenance rather than requiring ancestry. The companion is separate because `.github/workflows/*` is protected from routine ZIP updates. Five synthetic validator scenarios passed: disjoint HANDOFF merge with unrelated HEAD, separately pre-published target-HANDOFF bootstrap recovery, genuine conflict rejection without partial writes, changed-source rejection without partial writes, and release replay rejection. YAML parsing, Bash syntax, embedded Python compilation and exact embedded/standalone validator equivalence passed. Live GitHub Actions, PostGIS migration and post-update CI remain pending. The combined R17/R18 archive is the bootstrap release and requires database setup. |
| 2026-12-04 | **Update and set up #32 rejected the prepared archive [owner/GitHub]** | The schema-v1 updater stopped at `Stale-file protection: HANDOFF.md changed after base commit 50fec357`. The log shows rejection during validation before staging any files or entering the database step; no source files were written and no database migration ran. This is the failure that motivated the permanent versioned identity and HANDOFF three-way merge protocol below. |
| 2026-12-04 | **Combined R17 + R18 source delta prepared** (base `50fec357067d6039f3c67beef1a54782f7abdbcf`; schema upgrade required) | Replaces the earlier partial CSS-only R17 attempt with one combined source delta. Files updated: `HANDOFF.md`, `backend/backend_routes_admin.js`, `backend/backend_routes_schedule.js`, `backend/backend_routes_units.js`, `backend/scripts/upgrade.js`, `backend/server.js`, `backend/tests/auth-admin.test.js`, `backend/tests/manning.test.js`, `web/src/__tests__/render.test.jsx`, `web/src/appearance.css`, `web/src/appearance_light_fixes.css`, `web/src/consoles/dispatch_console.jsx`, `web/src/consoles/ops_console.jsx`, `web/src/consoles/schedule_console.jsx`, and `web/src/consoles/team_console.jsx` (16 repository paths including the root HANDOFF and `.ems-project.json` (the manifest and embedded base HANDOFF are archive-only control members)). R17: Team/OPS/Schedule use shared semantic theme tokens; selection, control, date/time and map-key contrast are improved; white unsaved-call legend marker has a visible border/fill. R18: Team no longer edits unit/seat; personnel summary returns current unit, Driver/Non-driver role and physical fleet vehicle number; per-person `can_drive` defaults false on new staff; the Team checkbox reflects the saved state only after the API accepts it; eligible EMT/AEMT/paramedics can drive; shared placement, direct seat change, schedule create/edit/apply reject ineligible drivers; row locks serialize assignment/eligibility changes; MVO no longer automatically becomes Driver. `UPGRADE_SQL` adds `crew_members.can_drive BOOLEAN NOT NULL DEFAULT FALSE`; first run preserves legacy MVOs and every active/future scheduled Driver, other staff default No, later reruns preserve administrator choices. Removing field role frees current OPS assignment and clears `can_drive`; scheduled Driver duty must be changed first. Existing `crew_members` RLS and runtime table grants apply; no new table/policy was added. Health build marker 15 → 16. Manifest declares `requires_database: true`; enable database setup and keep account reset options OFF. Static verification: `node --check` passed for every backend `.js`; TypeScript `transpileModule` parser checks passed for Team/OPS/Schedule/Dispatch JSX and render tests; tinycss2 parsed both appearance stylesheets with no errors. Functional limits: local Node is v22.16/npm10.9, not CI Node26; backend dependencies and PostgreSQL16/PostGIS/Docker are absent; `web npm test` cannot start because `vitest` is not installed (`sh: vitest: not found`); offline install previously failed `ENOTCACHED` for `yargs-parser@18.1.3`. Therefore full Postgres/backend integration tests, web/Vitest tests, Vite production build, schema upgrade against disposable PostGIS, RLS/restricted-role validation, live GitHub Actions/CI and real desktop/phone QA are **not run**. The protocol-v2 updater does not require `50fec357...` to be an ancestor of current `main`; it records that SHA as source provenance, validates each changed source target against its exact base SHA-256, and three-way merges HANDOFF from the embedded base. Prepared, not yet applied/deployed or CI-accepted. |
| 2026-12-04 | **Handoff reproducibility/repository-retrieval update prepared** (source snapshot `50fec357067d6039f3c67beef1a54782f7abdbcf`) | Owner supplied the current `EMS-main.zip` once so the complete 97-file/109-entry source snapshot could be inspected. The archive comment supplies the full source marker; archive SHA-256 `44de4366b3104db58db6a3efb767b976b2e7a785bd87d3c4448f1b5991958c9b`; no `.git` metadata. Updated this handoff with public-source retrieval fallback ladder (clone → API/codeload at full SHA → raw files/commit diff), explicit no-repeat-owner-ZIP rule, mandatory documentation checklist, exact Node 26 + PostGIS 16-3.4 CI-equivalent commands, destructive-test warnings, migration/upgrade verification, file-level Team/OPS/backend map, and R17/R18 acceptance matrix. Snapshot source includes the R17 CSS import and stylesheet; R17 remains open because the owner reports incomplete Light mode. R18 remains unimplemented. Verification in this assistant environment: backend JavaScript `node --check` passed for all backend `.js` files. Full npm install/web tests/build were not completed: environment Node `v22.16.0` / npm `10.9.2`, web `npm ci` timed out with dependency engine warnings, and Docker/psql/pg_isready are unavailable; no backend PostGIS tests, web tests, production build or live branch/API check are claimed. Last CI evidence remains EMS CI #12 on `dc74f1b`, not this `50fec357` snapshot. |
| 2026-12-04 | **Earlier partial R17 CSS-only package — superseded** (base `dc74f1b60f938eb10756f62cf91b4b588fbff18c`) | This earlier package added broad Light-only CSS overrides for inline-hex surfaces, inputs/date/time controls, selected states and map/Leaflet panels. The owner correctly reported that it did not correct the entire issue set and it did not include Field Personnel/driver-eligibility behavior. Do not re-upload or treat it as the completed release. It is superseded by the combined R17/R18 package at the top of this status log. The current delta modifies the actual component theme tokens and the staffing UI/backend/data model together. |

COMMON BASE VERSION (for comparison)
| 2026-12-04 | **R17 Light-mode contrast delta prepared** (base `dc74f1b60f938eb10756f62cf91b4b588fbff18c`) | Adds `web/src/appearance_light_fixes.css` after existing `appearance.css` and imports it in `web/src/main.jsx`. Overrides missed inline hex color values used by Team expanded detail panels and OPS surfaces/fields; strengthens date/time input contrast, dropdown options, selected schedule/date/time states and keyboard focus; lightens Leaflet controls and app map-legend containers without changing map tiles or marker colors. Includes updated root handoff. No DDL, API or health marker change. ZIP manifest/member/CRC validation performed locally; repository CI/build and desktop/phone visual QA remain pending after owner upload. Field Personnel read-only assignment display and independent driver-eligibility enforcement are recorded as R18 and are not included in this CSS-only package. |
</pre>
</details>
| 2026-12-04 | **R6 Phase 1 applied [GitHub]** — `dc74f1b60f938eb10756f62cf91b4b588fbff18c` (parent `7e2e958`) | Update and set up #28 completed successfully and created this source commit. EMS CI #12 passed on `dc74f1b`; GitHub lists the PostgreSQL 16 + PostGIS backend job and web tests/production build as successful. R6 adds `X-Server-Time`, CORS exposure, Dispatch freshness/connection indicator, duplicate in-flight request coalescing and action-control pending locks; health marker 14 → 15. The R6 delivery does not alter dispatch permissions or database schema. Browser/phone QA and the priority-based BLS/ALS inference removal remain open. |
| 2026-12-04 | **R5 applied [owner]** — `edd75fd4acc8596f877717ea33dc36bf45f4e047` (parent `a6eeefe`) | Corrected archive published `backend/scripts/run_upgrade.js` and updated `HANDOFF.md`; archive removed by the update workflow. Owner confirms Update and set up succeeded and EMS CI passed. Database setup was unchecked as this was a no-DDL release, so the hosted database-upgrade branch was not exercised. |
| 2026-12-04 | **R5 corrected delta prepared** (base `c5a9796fec981f4e5dbb572f6f5e30e9200f00f4`) | Rebuilt after the first archive was correctly rejected as stale. The corrected ZIP contains only the updated root `HANDOFF.md` and new `backend/scripts/run_upgrade.js`; the four R4 documentation files are already on `main` from `847cad8` and are not re-uploaded. Manifest declares `requires_database: false`; no DDL or health build change. Local verification on 2026-12-04: workflow YAML parsed; embedded validator passed Python compilation; `run_upgrade.js` passed `node --check`; ZIP CRC, manifest and exact-member checks passed; the workflow validator accepted a valid update/create archive and rejected a stale-HANDOFF archive without modifying files in a synthetic Git repository. The live GitHub runner and hosted database have not been tested by the assistant. Awaiting owner re-upload and successful Update and set up + CI run. |
| 2026-12-04 | **Update and set up #23 failed [owner/GitHub]** at commit `028e374ddaa54335e83c99a52ef734594a5b26f5` (parent `c5a9796`) | Stopped at “Validate and stage the update archive”: `Stale-file protection: HANDOFF.md changed after base commit 463ee778`. The R4 documentation update changed `HANDOFF.md` in `847cad8`, so `463ee77` was too old a base. The validator stopped before staging/writing; the owner had database setup unchecked, and no database step ran. Corrected package base is `c5a9796`. |
| 2026-12-04 | `028e374` | Owner uploaded the first R5 `ems-update.zip` (33.9 KB); one file changed. This is an archive-upload commit only, not an applied source update. Update and set up #23 rejected its manifest at stale-file validation. |
| 2026-12-04 | `c5a9796` | Owner installed the replacement `.github/workflows/update-and-setup.yml`; commit parent `847cad8`, one workflow file changed (+408/−61). This is the installed R5 workflow baseline. |
| 2026-12-04 | `847cad8` | **Apply update** (parent `601dedd`); applied the R4 documentation refresh: `README.md`, `DEPLOYMENT.md`, `backend/README.md`, `HANDOFF.md`; also removed the uploaded archive. R4 is complete. |
| 2026-12-04 | `463ee77` | **Apply update** (parent `b691805`); commit page shows 3 files changed, +69/−31, including `HANDOFF.md`, uploaded `ems-update.zip` and `web/vite.config.js`. This is the earlier pre-R4 documentation baseline; R4 was later applied in `847cad8`. |
| 2026-12-04 | `fa20ff2` | Added initial `.github/workflows/ci.yml` with PostgreSQL 16 + PostGIS backend job and web tests/build. First version triggered on ZIP-only uploads; corrected later. |
| 2026-12-04 | `20d6a611` | ZIP-only upload of the first CI companion archive; it triggered CI against the pre-unpacked source. Owner's log showed backend pass and web storage failure; build step was not reached. This is historical and superseded by the R3 fix/green run. |
| 2026-12-04 | `9c2d989` | **Apply update** (parent `990c6c8`; 8 files, +594/−32): New Call expand/restore, appearance Settings and Dark/Light browser-local preference; health build 13 → 14; appearance preference test added. Owner confirms controls visible; behaviour/layout QA remains open. |
| 2026-12-04 | `990c6c8` | ZIP upload for New Call/appearance delivery; unpacked by `9c2d989`. |
| 2026-12-04 | `df8ff93` | **Apply update** (parent `d25a34c`; 8 files, +210/−50): geocoding route/service forwards optional `span`; call-form map picker passes current map centre; geocoder/web tests updated; health build 13. Owner reports this enabled nearby-block search and manually precise pin placement for addresses the geocoder could not match exactly. |
| 2026-12-04 | `d25a34c` | Parent commit for the `df8ff93` manual-pin/geocoding delivery. |

---

<details>
<summary>Concurrent HANDOFF edits retained — EMS-0007 (overlap 5)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0006 (overlap 8)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
&amp;lt;details&amp;gt;
&amp;lt;summary&amp;gt;Concurrent HANDOFF edits retained — EMS-0005 (overlap 6)&amp;lt;/summary&amp;gt;

&amp;lt;pre&amp;gt;
CURRENT MAIN VERSION (preserved)
&amp;amp;lt;details&amp;amp;gt;
&amp;amp;lt;summary&amp;amp;gt;Concurrent HANDOFF edits retained — EMS-0004 (overlap 8)&amp;amp;lt;/summary&amp;amp;gt;

&amp;amp;lt;pre&amp;amp;gt;
CURRENT MAIN VERSION (preserved)
&amp;amp;amp;lt;details&amp;amp;amp;gt;
&amp;amp;amp;lt;summary&amp;amp;amp;gt;Concurrent HANDOFF edits retained — EMS-0003 (overlap 10)&amp;amp;amp;lt;/summary&amp;amp;amp;gt;

&amp;amp;amp;lt;pre&amp;amp;amp;gt;
CURRENT MAIN VERSION (preserved)
&amp;amp;amp;amp;lt;details&amp;amp;amp;amp;gt;
&amp;amp;amp;amp;lt;summary&amp;amp;amp;amp;gt;Concurrent HANDOFF edits retained — EMS-0002 (overlap 11)&amp;amp;amp;amp;lt;/summary&amp;amp;amp;amp;gt;

&amp;amp;amp;amp;lt;pre&amp;amp;amp;amp;gt;
CURRENT MAIN VERSION (preserved)
&amp;amp;amp;amp;amp;lt;details&amp;amp;amp;amp;amp;gt;
&amp;amp;amp;amp;amp;lt;summary&amp;amp;amp;amp;amp;gt;Concurrent HANDOFF edits retained — EMS-0001 (overlap 14)&amp;amp;amp;amp;amp;lt;/summary&amp;amp;amp;amp;amp;gt;

&amp;amp;amp;amp;amp;lt;pre&amp;amp;amp;amp;amp;gt;
CURRENT MAIN VERSION (preserved)
&amp;amp;amp;amp;amp;lt;!-- EMS-HANDOFF-RECONCILIATION:START --&amp;amp;amp;amp;amp;gt;
### HANDOFF merge reconciliation (automatically maintained)

The updater preserved 14 overlapping edit block(s) for **EMS-0001**. Each collapsible block retains the current `main` wording, the incoming release wording, and the common base where available. Nothing was silently discarded. Review these blocks when next editing the affected section; do not remove either version without reconciling it.
&amp;amp;amp;amp;amp;lt;!-- EMS-HANDOFF-RECONCILIATION:END --&amp;amp;amp;amp;amp;gt;

&amp;amp;amp;amp;lt;!-- EMS-HANDOFF-RECONCILIATION:START --&amp;amp;amp;amp;gt;
### HANDOFF merge reconciliation (automatically maintained)

The updater preserved 11 overlapping edit block(s) for **EMS-0002**. Each collapsible block retains the current `main` wording, the incoming release wording, and the common base where available. Nothing was silently discarded. Review these blocks when next editing the affected section; do not remove either version without reconciling it.
&amp;amp;amp;amp;lt;!-- EMS-HANDOFF-RECONCILIATION:END --&amp;amp;amp;amp;gt;

&amp;amp;amp;lt;!-- EMS-HANDOFF-RECONCILIATION:START --&amp;amp;amp;gt;
### HANDOFF merge reconciliation (automatically maintained)

The updater preserved 10 overlapping edit block(s) for **EMS-0003**. Each collapsible block retains the current `main` wording, the incoming release wording, and the common base where available. Nothing was silently discarded. Review these blocks when next editing the affected section; do not remove either version without reconciling it.
&amp;amp;amp;lt;!-- EMS-HANDOFF-RECONCILIATION:END --&amp;amp;amp;gt;

&amp;amp;lt;!-- EMS-HANDOFF-RECONCILIATION:START --&amp;amp;gt;
### HANDOFF merge reconciliation (automatically maintained)

The updater preserved 8 overlapping edit block(s) for **EMS-0004**. Each collapsible block retains the current `main` wording, the incoming release wording, and the common base where available. Nothing was silently discarded. Review these blocks when next editing the affected section; do not remove either version without reconciling it.
&amp;amp;lt;!-- EMS-HANDOFF-RECONCILIATION:END --&amp;amp;gt;

&amp;lt;!-- EMS-HANDOFF-RECONCILIATION:START --&amp;gt;
### HANDOFF merge reconciliation (automatically maintained)

The updater preserved 6 overlapping edit block(s) for **EMS-0005**. Each collapsible block retains the current `main` wording, the incoming release wording, and the common base where available. Nothing was silently discarded. Review these blocks when next editing the affected section; do not remove either version without reconciling it.
&amp;lt;!-- EMS-HANDOFF-RECONCILIATION:END --&amp;gt;

&lt;!-- EMS-HANDOFF-RECONCILIATION:START --&gt;
### HANDOFF merge reconciliation (automatically maintained)

The updater preserved 8 overlapping edit block(s) for **EMS-0006**. Each collapsible block retains the current `main` wording, the incoming release wording, and the common base where available. Nothing was silently discarded. Review these blocks when next editing the affected section; do not remove either version without reconciling it.
&lt;!-- EMS-HANDOFF-RECONCILIATION:END --&gt;

<!-- EMS-HANDOFF-RECONCILIATION:START -->
### HANDOFF merge reconciliation (automatically maintained)

The updater preserved 5 overlapping edit block(s) for **EMS-0007**. Each collapsible block retains the current `main` wording, the incoming release wording, and the common base where available. Nothing was silently discarded. Review these blocks when next editing the affected section; do not remove either version without reconciling it.
<!-- EMS-HANDOFF-RECONCILIATION:END -->

**End of handoff.** Always read this file completely and verify the live GitHub `main` HEAD before beginning another change. Never ask the owner for another repository ZIP as the normal source-retrieval path; follow §0.1. Update this handoff with every delivery per §0.2. R3–R6 are applied; the last independently verified green source/CI baseline is `dc74f1b` (Update and set up #28; EMS CI #12). The one-time source snapshot `50fec357...` includes the R17 CSS import/file, but the owner reports Light-mode fixes remain incomplete and no post-snapshot CI or visual acceptance is established. R17 must be finished across every named screen and verified on desktop/phone. R18 remains unimplemented and requires Team/OPS frontend work, backend driver-eligibility enforcement, a safe schema upgrade and disposable PostgreSQL/PostGIS tests. The priority-based BLS/ALS capability heuristic remains open for a separate targeted edit. The owner uses GitHub&amp;amp;amp;amp;amp;amp;#x27;s web UI only; the assistant supplies the delta ZIP and exact click-by-click instructions.

INCOMING RELEASE VERSION EMS-0001 (preserved)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; the updater also resolves it at run time and prints its full SHA. The canonical project is `n0nam3-bot/EMS`; version identity is tracked by `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. Use update protocol v2.1: payload and per-file SHA-256 checks, exact archive membership, persistent release/handoff counters, embedded base HANDOFF and conflict-preserving three-way reconciliation. A changed HANDOFF alone must never trigger the old blanket stale-file error; unrelated commits must not block unchanged source targets. Changed source targets still fail closed. Overlapping HANDOFF edits are preserved in clearly labeled collapsible comparison blocks; they no longer block unrelated source publication. Do not ask the owner for another repository ZIP. R17/R18 remains a prepared source release until the database-enabled update, CI and real-browser QA are successful. The owner uses GitHub web UI only; provide delta-only ZIPs and exact click-by-click instructions. The workflow companion is updated separately once when protocol changes; routine source releases do not edit it.

COMMON BASE VERSION (for comparison)
**End of handoff.** Always verify current GitHub `main` HEAD before beginning the next change. R3–R6 are applied; R6 source commit `dc74f1b` passed Update and set up #28 and EMS CI #12. R17 is a CSS-only Light-mode contrast follow-up prepared from `dc74f1b`; after upload, verify the Update and set up run, EMS CI, and desktop/phone appearance. R18 captures the Field Personnel read-only assignment summary and independent driver-eligibility requirement; it needs a separate backend/schema-aware implementation. The priority-based BLS/ALS capability heuristic remains open for a separate targeted edit.
&amp;amp;amp;amp;amp;lt;/pre&amp;amp;amp;amp;amp;gt;
&amp;amp;amp;amp;amp;lt;/details&amp;amp;amp;amp;amp;gt;

INCOMING RELEASE VERSION EMS-0002 (preserved)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; the updater also resolves it at run time and prints its full SHA. The canonical project is `n0nam3-bot/EMS`; version identity is tracked by `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. Use update protocol v2.2: payload and per-application-source SHA-256 checks, exact archive membership, persistent release/HANDOFF counters, embedded base HANDOFF with conflict-preserving three-way reconciliation, and runtime merge of the machine-managed project registry. A changed HANDOFF alone must never trigger the old blanket stale-file error; unrelated commits must not block unchanged source targets. Genuine application source target changes still fail closed. Do not ask the owner for another repository ZIP. EMS-0001 (R17/R18) was published at `a960272`; its backend CI is red (83/92 tests passed). EMS-0002 is prepared to correct the SQL parameter typing and R18 backend test fixtures; it has no DDL and declares `requires_database: false`. R17 real-browser/phone visual acceptance and R18 end-to-end operational QA remain open, and EMS-0002 CI has not yet been rerun. The owner uses GitHub web UI only; provide delta-only ZIPs and exact click-by-click instructions. The workflow companion is updated separately only when protocol changes; routine source releases do not edit it.

COMMON BASE VERSION (for comparison)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; the updater also resolves it at run time and prints its full SHA. The canonical project is `n0nam3-bot/EMS`; version identity is tracked by `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. Use update protocol v2.2: payload and source-target SHA-256 checks, exact archive membership, persistent release/HANDOFF counters, embedded base HANDOFF with conflict-preserving three-way reconciliation, and runtime merge of the machine-managed project registry. A changed HANDOFF alone must never trigger the old blanket stale-file error; unrelated commits must not block unchanged source targets. Changed source targets still fail closed. Overlapping HANDOFF edits are preserved in clearly labeled collapsible comparison blocks; they no longer block unrelated source publication. Do not ask the owner for another repository ZIP. R17/R18 remains a prepared source release until the database-enabled update, CI and real-browser QA are successful. The owner uses GitHub web UI only; provide delta-only ZIPs and exact click-by-click instructions. The workflow companion is updated separately once when protocol changes; routine source releases do not edit it.
&amp;amp;amp;amp;lt;/pre&amp;amp;amp;amp;gt;
&amp;amp;amp;amp;lt;/details&amp;amp;amp;amp;gt;

INCOMING RELEASE VERSION EMS-0003 (preserved)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; the updater also resolves it at run time and prints its full SHA. The canonical project is `n0nam3-bot/EMS`; version identity is tracked by `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. Use installed update protocol v2.2: payload and per-application-source SHA-256 checks, exact archive membership, persistent release/HANDOFF counters, embedded base HANDOFF with conflict-preserving three-way reconciliation, and runtime merge of the machine-managed project registry. A changed HANDOFF alone must never trigger a blanket stale-file error; unrelated commits must not block unchanged source targets. Genuine application source target changes still fail closed. Do not ask the owner for another repository ZIP. EMS-0002 was applied successfully per owner report; the exact publication commit and CI run details were not supplied. EMS-0003 implements R7 Reports/timeline with no DDL, health marker 18 and `requires_database: false`; full CI and browser acceptance are pending. R17 Light-mode and R18 staffing/driver eligibility visual/operational acceptance remain open. Owner explicitly prioritized R7 before those remaining QA checks; R8 follows R7 acceptance. The owner uses GitHub web UI only; provide delta-only ZIPs and exact click-by-click instructions. Workflow companion is updated separately only when protocol changes; routine source releases do not edit it.

COMMON BASE VERSION (for comparison)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; the updater also resolves it at run time and prints its full SHA. The canonical project is `n0nam3-bot/EMS`; version identity is tracked by `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. Use update protocol v2.2: payload and per-application-source SHA-256 checks, exact archive membership, persistent release/HANDOFF counters, embedded base HANDOFF with conflict-preserving three-way reconciliation, and runtime merge of the machine-managed project registry. A changed HANDOFF alone must never trigger the old blanket stale-file error; unrelated commits must not block unchanged source targets. Genuine application source target changes still fail closed. Do not ask the owner for another repository ZIP. EMS-0001 (R17/R18) was published at `a960272`; its backend CI is red (83/92 tests passed). EMS-0002 is prepared to correct the SQL parameter typing and R18 backend test fixtures; it has no DDL and declares `requires_database: false`. R17 real-browser/phone visual acceptance and R18 end-to-end operational QA remain open, and EMS-0002 CI has not yet been rerun. The owner uses GitHub web UI only; provide delta-only ZIPs and exact click-by-click instructions. The workflow companion is updated separately only when protocol changes; routine source releases do not edit it.
&amp;amp;amp;lt;/pre&amp;amp;amp;gt;
&amp;amp;amp;lt;/details&amp;amp;amp;gt;

INCOMING RELEASE VERSION EMS-0004 (preserved)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; the updater also resolves it at run time and prints its full SHA. The canonical project is `n0nam3-bot/EMS`; version identity is tracked by `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. Use installed update protocol v2.2: payload and per-application-source SHA-256 checks, exact archive membership, persistent release/HANDOFF counters, embedded base HANDOFF with conflict-preserving three-way reconciliation, and runtime merge of the machine-managed project registry. A changed HANDOFF alone must never trigger a blanket stale-file error; unrelated commits must not block unchanged source targets. Genuine application source target changes still fail closed. Do not ask the owner for another repository ZIP. EMS-0002 was applied successfully per owner report; exact publication commit/CI run details were not supplied. EMS-0003 implements R7 Reports/timeline, no DDL, health marker 18 and `requires_database: false`; deployment/CI/browser acceptance is not owner-confirmed. EMS-0004 implements R8 Audit Trail UI, shared semantic theme tokens and a clear demo-only Investigations label; no DDL/backend changes, `requires_database: false`, release sequence 4 after EMS-0003 sequence 3. R17 Light-mode and R18 staffing/driver eligibility visual/operational acceptance remain open. The owner uses GitHub web UI only; provide delta-only ZIPs and exact click-by-click instructions. Workflow companion is updated separately only when protocol changes; routine source releases do not edit it.

COMMON BASE VERSION (for comparison)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; the updater also resolves it at run time and prints its full SHA. The canonical project is `n0nam3-bot/EMS`; version identity is tracked by `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. Use installed update protocol v2.2: payload and per-application-source SHA-256 checks, exact archive membership, persistent release/HANDOFF counters, embedded base HANDOFF with conflict-preserving three-way reconciliation, and runtime merge of the machine-managed project registry. A changed HANDOFF alone must never trigger a blanket stale-file error; unrelated commits must not block unchanged source targets. Genuine application source target changes still fail closed. Do not ask the owner for another repository ZIP. EMS-0002 was applied successfully per owner report; the exact publication commit and CI run details were not supplied. EMS-0003 implements R7 Reports/timeline with no DDL, health marker 18 and `requires_database: false`; full CI and browser acceptance are pending. R17 Light-mode and R18 staffing/driver eligibility visual/operational acceptance remain open. Owner explicitly prioritized R7 before those remaining QA checks; R8 follows R7 acceptance. The owner uses GitHub web UI only; provide delta-only ZIPs and exact click-by-click instructions. Workflow companion is updated separately only when protocol changes; routine source releases do not edit it.
&amp;amp;lt;/pre&amp;amp;gt;
&amp;amp;lt;/details&amp;amp;gt;

INCOMING RELEASE VERSION EMS-0005 (preserved)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; the updater also resolves it at run time and prints its full SHA. The canonical project is `n0nam3-bot/EMS`; version identity is tracked by `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. Current next action: complete the protected CI/updater edits in §4.8, then upload `EMS-0005-versioned-release-history.zip` directly to `uploads/`. The installed intake workflow applies the archive automatically to its repository-relative paths; never manually unzip it. Diagnose and fix R7/R8 before R9/R10. Per-release history is kept in `releases/EMS-####/`; this root `HANDOFF.md` remains authoritative. Do not upload a schema-v3 package until the Protocol-v3 workflow is installed.

COMMON BASE VERSION (for comparison)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; the updater also resolves it at run time and prints its full SHA. The canonical project is `n0nam3-bot/EMS`; version identity is tracked by `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. Use installed update protocol v2.2: payload and per-application-source SHA-256 checks, exact archive membership, persistent release/HANDOFF counters, embedded base HANDOFF with conflict-preserving three-way reconciliation, and runtime merge of the machine-managed project registry. A changed HANDOFF alone must never trigger a blanket stale-file error; unrelated commits must not block unchanged source targets. Genuine application source target changes still fail closed. Do not ask the owner for another repository ZIP. EMS-0002 was applied successfully per owner report; exact publication commit/CI run details were not supplied. EMS-0003 implements R7 Reports/timeline, no DDL, health marker 18 and `requires_database: false`; deployment/CI/browser acceptance is not owner-confirmed. EMS-0004 implements R8 Audit Trail UI, shared semantic theme tokens and a clear demo-only Investigations label; no DDL/backend changes, `requires_database: false`, release sequence 4 after EMS-0003 sequence 3. R17 Light-mode and R18 staffing/driver eligibility visual/operational acceptance remain open. The owner uses GitHub web UI only; provide delta-only ZIPs and exact click-by-click instructions. Workflow companion is updated separately only when protocol changes; routine source releases do not edit it.
&amp;lt;/pre&amp;gt;
&amp;lt;/details&amp;gt;

INCOMING RELEASE VERSION EMS-0006 (preserved)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; the updater also resolves it at run time and prints its full SHA. The canonical project is `n0nam3-bot/EMS`; version identity is tracked by `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. Current next action: upload exactly one `uploads/EMS-0006-r7-r8-ci-repair.zip` package to the installed Protocol-v2.2 versioned inbox and commit it to `main`; the intake validates it and automatically starts Update and set up. Never manually unzip it, copy members or click Run workflow for a normal no-DDL release. Keep database setup and both account-reset options OFF. After publication, require backend/PostGIS, web/Vitest and production-build success before marking R7/R8 CI-verified. Keep metric-definition, tenant/role/privacy and desktop/phone acceptance open until actually checked. Once R7/R8 are green and accepted, install the prepared Protocol-v3 updater as a separate protected-workflow edit. Do not advance to R9/R10 before these gates. Per-release history is kept in `releases/EMS-####/`; this root `HANDOFF.md` remains authoritative. Never upload a schema-v3 package until the Protocol-v3 workflow is installed.

COMMON BASE VERSION (for comparison)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; the updater also resolves it at run time and prints its full SHA. The canonical project is `n0nam3-bot/EMS`; version identity is tracked by `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. Current next action: complete the protected CI/updater edits in §4.8, then upload `EMS-0005-versioned-release-history.zip` directly to `uploads/`. The installed intake workflow applies the archive automatically to its repository-relative paths; never manually unzip it. Diagnose and fix R7/R8 before R9/R10. Per-release history is kept in `releases/EMS-####/`; this root `HANDOFF.md` remains authoritative. Do not upload a schema-v3 package until the Protocol-v3 workflow is installed.
&lt;/pre&gt;
&lt;/details&gt;

INCOMING RELEASE VERSION EMS-0007 (preserved)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; the Protocol-v3 updater resolves the checked-out branch SHA at run time and verifies exact file-target hashes. The canonical project is `n0nam3-bot/EMS`; version identity is tracked by `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. For subsequent normal releases, keep the receipt-gated `.github/workflows/ci.yml` and Protocol-v3 updater installed, keep the legacy `.github/workflows/uploads-intake.yml` retired, and keep workflow-installation kits out of `uploads/`. Upload exactly one valid schema-v3 application package: `uploads/EMS-0007-r7-timeline-readme-create-fix.zip`. Do not manually unzip it, create root `ems-update.zip`, or click Run workflow for a normal upload. EMS-0007 declares `requires_database: false`; no DDL or account reset occurs. The updater tests/builds candidate code before publication, writes a receipt and removes the ZIP from the current tree only on success; failure retains the ZIP and diagnostics. CI runs after a real release receipt, not after deletion-only/no-op cleanup. Require full backend/PostGIS, web/Vitest and production-build success before marking R7/R8 CI-verified. Keep R7 metric-definition, tenant/role/privacy and desktop/phone acceptance open until checked. Do not advance to R9/R10 before these gates. Per-release history is kept in `releases/EMS-####/`; this root `HANDOFF.md` remains authoritative.

COMMON BASE VERSION (for comparison)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; the updater also resolves it at run time and prints its full SHA. The canonical project is `n0nam3-bot/EMS`; version identity is tracked by `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. Current next action: upload exactly one `uploads/EMS-0006-r7-r8-ci-repair.zip` package to the installed Protocol-v2.2 versioned inbox and commit it to `main`; the intake validates it and automatically starts Update and set up. Never manually unzip it, copy members or click Run workflow for a normal no-DDL release. Keep database setup and both account-reset options OFF. After publication, require backend/PostGIS, web/Vitest and production-build success before marking R7/R8 CI-verified. Keep metric-definition, tenant/role/privacy and desktop/phone acceptance open until actually checked. Once R7/R8 are green and accepted, install the prepared Protocol-v3 updater as a separate protected-workflow edit. Do not advance to R9/R10 before these gates. Per-release history is kept in `releases/EMS-####/`; this root `HANDOFF.md` remains authoritative. Never upload a schema-v3 package until the Protocol-v3 workflow is installed.
</pre>
</details>
