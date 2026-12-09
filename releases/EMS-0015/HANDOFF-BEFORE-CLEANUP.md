<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0014","release_sequence":14,"revision":14} -->
# HANDOFF — EMS Dispatch & Operations Platform

> **Read this entire file at the start of every new chat.** This is the project's operating record: current state, execution rules, architecture invariants, owner decisions, known issues, roadmap, delivery workflow and evidence history. If another project document conflicts with this file, use this file as the operational source of truth and correct the stale document.

| | |
|---|---|
| Repository | <https://github.com/n0nam3-bot/EMS> — public, default branch `main` |
| Clone URL | `https://github.com/n0nam3-bot/EMS.git` |
| Live development site | <https://ems-delta-indol.vercel.app/> |
| Direct handoff | <https://github.com/n0nam3-bot/EMS/blob/main/HANDOFF.md> |
| Project identity | `n0nam3-bot/EMS`; `.ems-project.json` is the Protocol-v3 release/continuity registry. |
| Verified source base for this package | `86b168fe1e718892e9c17e1935bb05cc4e416745` (`main`, resolved in the preceding repository audit and cross-checked against current pinned source files). |
| Latest applied source package at package base | **EMS-0013 / sequence 13**, `.ems-project.json` state `applied`; permanent receipt exists and records successful candidate preflight. |
| Application version at package base | `EMS-0013` / sequence `13`; backend build marker `20`, source-confirmed by root `version.json` and `backend/backend_version.js`. Production `/api/version` was not independently retrieved. |
| Current HANDOFF at package base | Revision **13**. The published EMS-0013 merge preserved two overlapping HANDOFF blocks. The embedded revision-13 common-base payload for this merge is SHA-256 `a82f96791a98f62ae9f2db6f72899ad7c0e689e30534936f2109238e973e0cba`; the live merged file is not byte-identical to that base. This package advances the revision to **14**. |
| EMS-0013 publication evidence | Receipt `releases/EMS-0013/deployment-receipt.json`: updater run `48204549231`, candidate backend/PostGIS + web tests + production build passed; follow-up EMS CI **#72 passed**. |
| Production deployment | **Unverified.** Release Manager/Vercel deployment and live `/api/version` must still be checked separately. |
| Protocol | **Protocol v3** is installed. One schema-v3 `EMS-####-<lowercase-title-slug>.zip` goes directly into `uploads/`; the normal upload commit automatically validates, runs candidate tests/build and publishes. |
| Version authority | Root `version.json` is the sole application-version source; `backend/backend_version.js` imports and validates it; `.ems-project.json` remains the protocol registry. |
| Current package | EMS-0014 is a documentation/continuity reconciliation of EMS-0013 publication evidence. It advances the shared app-version marker to EMS-0014 / sequence 14 while keeping backend build 20. No runtime feature or database behavior is changed; no DDL is declared. |
| Owner workflow | The owner uses GitHub web UI only, often from mobile. Provide one validated ZIP whenever the installed Protocol-v3 workflow supports it; do not require individual file editing, local Git or another full repository ZIP. |
| Data safety | EMS remains development software. Use synthetic/demo data only; it is not approved for real patient or staff information. |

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
Verify the current main HEAD SHA before editing using the source-retrieval fallback ladder in §0.1. A failed git clone is not a reason to ask the owner for a repository ZIP, install a plug-in, or perform local Git work.
Read every complete file being changed at the verified HEAD. Compare it with the current HEAD and preserve unrelated work.
Owner uses GitHub web UI only. Protocol v3 reads one schema-v3 `EMS-####-<lowercase-title-slug>.zip` directly from `uploads/`; never use the old root `ems-update.zip` staging convention. A normal upload commit automatically triggers validation, candidate tests/build, required explicitly approved DDL (only when declared) and publication. Do not click Run workflow for a normal release. Manual dispatch is only for retrying an exact pending path or explicitly approving a manifest-declared database migration. Every package includes updated root HANDOFF and exact manifest/payload/base hashes. Give click-by-click instructions; never ask the owner for another full repository ZIP.
Update HANDOFF.md in every delivery with decisions, changed files, migration details, exact reproducible test commands, evidence, unrun checks and the next step. Future work must be recoverable from the public repository plus this file; do not ask the owner to re-send a repository ZIP.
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

EMS is a multi-tenant dispatch and operations application with a React/Vite frontend, Node/Express backend and PostgreSQL/PostGIS persistence. The deployed source snapshot exposes ten role-filtered screen destinations: Dispatch, OPS, Schedule, Field Unit, ePCR, QA/QI, Reports, Compliance, Team and Platform. EMS-0004 adds an Audit Trail destination for `compliance_officer` and `read_only_auditor` only. At the EMS-0013 package base, `.ems-project.json` records sequence 13 as applied and root `version.json` reports EMS-0013 / sequence 13 / backend build 20. The permanent receipt records successful candidate preflight, and post-publication EMS CI #72 passed. The production Release Manager deployment and live `/api/version` response remain unverified. R8 authorization/privacy/browser acceptance remains open.

The backend includes route modules for authentication, platform administration, incidents/assignments/mutual aid, company administration, QA, inspections, facilities, schedules, fleet, reports, locations/geocoding, units, compliance, ePCR and audit. A route or screen existing in source is not proof that every workflow is finished or production-ready.

The New Call form supports address search and manual pickup/destination pinning. The server geocoder uses US Census and OpenStreetMap Nominatim; manual pinning remains necessary because no geocoder resolves every address. A manually dropped coordinate is the dispatcher's chosen point, not an independently verified postal address.

The New Call desktop window has expand/restore controls and retains the existing minimize-to-draft-tray interaction. Settings → Appearance offers Dark and Light. Appearance preference is stored in browser `localStorage` per signed-in user; there is no account-backed preference API or cross-device synchronization. R17 semantic palette, Team/OPS/Schedule, date/time selected-state and map-key changes are published in EMS-0001. Real desktop/phone visual acceptance remains pending; do not close R17 on source publication or CI alone.


### Application release visibility (EMS-0008)

- The public, non-sensitive `GET /api/version` endpoint returns the current deployed EMS application release, release sequence, independent backend build marker, deployment channel and optional Vercel source commit. It returns no tenant, user, patient or operational data and uses `Cache-Control: no-store`. At the EMS-0013 source base, `backend/backend_version.js` imports and validates root `version.json`, which reports EMS-0013 / sequence 13 / backend build 20. The permanent EMS-0013 source receipt and post-publication EMS CI #72 are recorded as passed. The live production response remains unverified.
- Every signed-in company user and platform administrator has an **About EMS** control in the shared top navigation. It reads the same backend endpoint, so all companies sharing this deployment see the same deployed application release.
- Platform administration also shows the current deployment version in its own version panel. The panel is an operational visibility tool, not a per-company deployment selector.
- The EMS-0013 source base identifies the shared application as `EMS-0013` / sequence 13. Backend build marker `20` is separate technical metadata. EMS-0014 advances the shared application version to sequence 14 while keeping build marker 20; this documentation/continuity release reconciles publication evidence and current operating guidance without changing dispatch or clinical runtime behavior.
- Root `version.json` is the single application-version authority. `backend/backend_version.js` imports and validates it, then `GET /api/version` supplies the shared value used by the company About EMS and platform version panels. Keep `.ems-project.json` as the Protocol-v3 release/HANDOFF registry; do not treat it as a second application-version file.

### Release Manager and protected deployment workflow (EMS-0011)

- Platform Administration adds a Release Manager below the read-only application version panel. It reads only verified `releases/EMS-####/deployment-receipt.json` entries through a server-side GitHub App integration and only lists receipts with the correct project/release identity, a valid archive SHA-256, successful backend/PostGIS + web tests + production build preflight, and `requires_database: false`.
- `GET /api/platform/releases` and `POST /api/platform/releases/deploy` remain behind the existing separate platform-admin session middleware. A company-user token receives 401. The browser never receives the GitHub App private key or installation token.
- The EMS Release Manager UI is the dynamic selector for a specific published release. It queues `repository_dispatch` event type `ems-release-deploy` and includes only the selected release ID plus the authenticated platform administrator UUID in `client_payload`; that administrator ID is not a manual GitHub Actions form input.
- The manual **Run workflow** form for `Deploy published EMS release` has exactly one input: a `release_id` dropdown with `latest-published`, `EMS-0010` and `EMS-0011`. GitHub Actions `workflow_dispatch` choices are static in YAML; `latest-published` resolves the newest verified receipt on `main` at run time. The Actions UI cannot dynamically populate choices from the release folder. The Platform Administration Release Manager remains the dynamic selector for every verified published release.
- The manual workflow no longer asks for a platform-admin ID. It automatically records `github.actor` and `github.actor_id` as the GitHub account that initiated the run. Requests coming from the EMS Release Manager use the platform-admin UUID sent in the repository-dispatch payload. These identities are intentionally distinguished in the workflow summary; they are not interchangeable.
- The protected workflow resolves the exact `Apply EMS-#### (validated EMS update)` commit from public `main`, validates its permanent receipt and matching `backend/backend_version.js`, refuses rollback/older target or any receipt requiring a database change, uses a shared-production concurrency group, builds the exact source using Vercel CLI and confirms the live production `/api/version` response.
- The GitHub App needs repository **Contents: write** to create a `repository_dispatch` event. The server requests only Contents: write, scoped to the single `EMS` repository. The prior Actions: write permission is not used by the EMS-0011 backend; the owner should remove Actions: write from the existing App after confirming the active workflow no longer uses it, then approve that installation permission update. The owner reports the existing App ID, installation ID and private key are already configured; those credentials and the Vercel project do not change. Each GitHub App permission change must be approved on the existing installation. Current App permissions were not independently inspected in this task.
- **Stage 1 remains shared-deployment only.** Every company sharing the existing Vercel project receives the same application release. The target selector explicitly disables “Specific company”; do not write a per-company version label that does not match running code.
- The earlier EMS-0011 deployment note proposed switching Vercel Git production builds to **Only build preview** after the protected CLI deployment path was proven. The current Vercel Git production-build mode and Ignored Build Step value are not independently verified here; do not change either setting as part of the EMS-0014 documentation reconciliation. Continue to use the existing Release Manager / protected deployment path and verify its receipt-backed live-version result. Do not create a second Vercel project. For a deliberately manual deployment workflow dispatch, `latest-published` resolves the newest verified receipt on `main`; ordinary uploads do not use this manual deployment workflow. The manual run records the GitHub actor automatically.
- Existing Vercel environment variables remain `EMS_RELEASE_GITHUB_APP_ID`, `EMS_RELEASE_GITHUB_APP_INSTALLATION_ID`, `EMS_RELEASE_GITHUB_APP_PRIVATE_KEY`; GitHub Actions repository secrets remain `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`. Never store values in the repository or handoff.
- EMS-0011 updates `backend/platform_release_manager.js` from the Actions workflow-dispatch endpoint to the Contents-permission `repository_dispatch` endpoint, updates its tests, removes `requested_by` from the manually visible workflow inputs, increments application release to EMS-0011 / sequence 11 and backend health marker 19→20. The workflow captures manual GitHub runs using `github.actor` / `github.actor_id`; the API event carries the already-authenticated platform-admin UUID privately in `client_payload`. No DDL, RLS, tenant schema, dispatch permission matrix or account-reset behavior changes; `requires_database: false`.

The source health marker was 14 at application-source baseline `9c2d989`. R6 Phase 1 added `X-Server-Time`, the Dispatch freshness/connection indicator and duplicate-write protection; it was applied at `dc74f1b` and the source marker became 15. EMS-0001 published R17/R18 and raised the marker to 16. EMS-0002 corrected the nullable PostgreSQL parameter typing and R18 backend test fixtures and raised the marker to 17; the owner reported that release worked, but did not provide the exact successful run/commit identifiers. EMS-0003 adds event-ledger-based reporting and per-call timeline views and raises the marker to 18. During R8 review, the `--ems-*` semantic tokens used by the R7 Reports console were found not to be defined in the appearance stylesheets; EMS-0004 defines the shared dark/light palette so Reports and Audit receive real values. EMS-0004 is frontend-only and does not change the health marker. No production operational approval is implied.

## 4. Delivery Pipeline and Runbooks

This section describes the **current Protocol-v3 process first**. Historical Protocol-v1/v2 notes are retained only for troubleshooting old runs; they are not instructions for normal releases.

### 4.1 Current release workflow (Protocol v3)

The canonical workflow files are `.github/workflows/update-and-setup.yml` and `.github/workflows/ci.yml`. The former processes application packages directly from `uploads/`; the latter runs post-publication verification only after a release receipt appears in its canonical release folder.

For a normal no-DDL application release:

1. Prepare one schema-v3 package named `EMS-####-lowercase-title-slug.zip`.
2. Commit that ZIP directly under `uploads/` on `main`. Exactly one direct `uploads/*.zip` package may be pending.
3. GitHub automatically starts **Update and set up**. Do not manually extract the ZIP, create a root `ems-update.zip`, or use **Run workflow** for a normal upload. Manual dispatch is reserved for an explicitly documented retry of the exact pending archive path.
4. The updater validates project identity, sequence, HANDOFF revision, exact ZIP membership, payload hashes, source-target base hashes, safe paths and archive integrity.
5. It stages the candidate source in the runner and runs the full backend/PostgreSQL 16 + PostGIS suite, web/Vitest suite and Vite production build before production database changes or source publication.
6. If the package declares `requires_database: true`, production migration additionally requires `approve_database_migration=true`. Company-owner and platform-administrator account create/reset inputs default OFF and remain independent explicit opt-ins. A no-DDL package must leave all three inputs OFF.
7. After successful preflight and any approved database work, the updater publishes the candidate, creates `releases/EMS-####/deployment-receipt.json`, and removes the submitted ZIP from the current `uploads/` tree. The original upload remains visible in public Git history and the exact ZIP is retained as an Actions artifact for 90 days.
8. The separate EMS CI workflow sees the new release receipt and runs post-publication backend/PostGIS tests and web tests/build. A successful updater run means published; a green EMS CI run means the published source passed the separate CI checks.

If validation, tests, migration or publication fail, the ZIP remains in `uploads/` and diagnostics are retained. Resolve or deliberately move that one pending package before submitting another. Do not delete a failed archive before inspecting the failure artifact.

### 4.2 Canonical release records and deployment receipts

`releases/EMS-####/` is the single permanent release-history location. Each release directory may contain:

- `CHANGELOG.md` — user-facing summary of the release.
- `RELEASE-AUDIT.md` or `PIPELINE-AUDIT.md` — implementation details, verification boundaries and decisions.
- `release-manifest.json` — intended package/release metadata.
- `deployment-receipt.json` — generated by the updater only after successful publication and candidate preflight.
- Additional explicitly named evidence or backup files for that release, such as EMS-0008's `HANDOFF-BEFORE-CLEANUP.md`.

The deployment receipt is not the release manifest. The manifest records what the package intends to deliver; the receipt records what was actually validated and published, including archive SHA-256, source commit, HANDOFF revision, database requirement, preflight result, Actions run ID and publication timestamp.

### 4.3 Release Manager production deployment path (EMS-0010 bootstrap; EMS-0011 workflow-form correction)

The ordinary Protocol-v3 process accepts, tests and publishes source packages. The existing Vercel project remains the only EMS production project. Once EMS-0011 is confirmed live and the protected CLI release path is tested, the owner may configure Vercel Ignored Build Step to **Only build preview**; this preserves previews while preventing ordinary Git pushes from bypassing the version selector. The protected `deploy-release.yml` companion then checks a permanent release receipt and exact source commit, refuses rollback and database-requiring releases, builds with `vercel build --prod`, deploys with `vercel deploy --prebuilt --prod`, and waits for `/api/version` confirmation.

EMS-0011 corrects the GitHub Actions manual form and backend trigger contract. The `workflow_dispatch` form exposes one static `release_id` dropdown (`latest-published`, `EMS-0010`, `EMS-0011`) and does not ask the user to type an actor ID. `latest-published` resolves the newest valid release receipt at run time. The GitHub Actions UI cannot dynamically populate dropdown choices from `releases/`; the Platform Administration Release Manager is the dynamic selector. Manual GitHub runs are attributed to `github.actor` / `github.actor_id`. Calls initiated inside EMS use the already-authenticated platform-admin UUID sent through GitHub's `repository_dispatch` event. The GitHub App requires repository Contents: write for this endpoint. See `releases/EMS-0011/RELEASE-MANAGER-SETUP.md` for the exact one-time transition steps. Company-specific deployments remain unsupported until R19; do not create another Vercel project or write per-company version labels.

EMS-0011 changes these existing source/test paths: `.ems-project.json`, `HANDOFF.md`, `backend/backend_routes_platform.js`, `backend/backend_version.js`, `backend/platform_release_manager.js`, `backend/server.js`, `backend/tests/api-client.test.js`, `backend/tests/platform-release-manager.test.js` and `web/src/__tests__/ems_version.test.jsx`. It creates `releases/EMS-0011/CHANGELOG.md`, `HANDOFF-BEFORE-ACTIONS-DROPDOWNS.md`, `RELEASE-AUDIT.md`, `RELEASE-MANAGER-SETUP.md`, `deploy-release.yml`, `release-manifest.json` and `validate-deploy-workflow.py`. The protected root workflow companion is separate from the application ZIP.

EMS-0008 changes the CI receipt gate to `releases/EMS-####/deployment-receipt.json`. During publication, the updater migrates each real legacy `uploads/processed/EMS-####.json` receipt byte-for-byte into the matching release folder. A conflicting destination or invalid receipt identity fails closed; it never overwrites a different receipt. After migration, `uploads/processed/` is removed if empty. Do not create new files there.

### 4.3 Upload inbox (`uploads/`)

`uploads/` is a temporary incoming package inbox, not an extraction destination and not a permanent release archive. The updater applies the package's repo-relative files directly to the repository working tree. No extracted subfolder is expected to appear in `uploads/`.

Only one direct versioned ZIP is accepted at a time. Uploads are public because this repository is public; packages must contain only code, tests and documentation. Never include passwords, tokens, secrets, real patient/staff information, production database dumps or confidential company data. Removing a package from the current branch does not erase its Git history or its retained Actions artifact.

For every source release, the archive filename, manifest `release.id` / `release.sequence`, root `version.json` `version` / `sequence`, backend `/api/version` values and generated receipt must agree. Protocol v3 does not infer or allocate the version from a ZIP filename. A release may not reuse an applied sequence. `version.json` also carries the independent positive `backend_build` marker; do not bump that marker for documentation-only work.

### 4.4 Database and account safety

The update workflow applies production DDL only when both conditions are true: the validated manifest declares `requires_database: true`, and the owner explicitly enables `approve_database_migration`. Candidate backend/PostGIS tests, web tests and production build must pass first. Database setup is never inferred from a package filename or a successful archive upload.

Company-owner and platform-admin create/reset inputs default OFF. Do not enable them for routine source releases. Do not change the role matrix, tenant authorization or patient/staff access policy through an unrelated release. The owner explicitly deferred permission expansion during development; preserve that decision.

### 4.5 CI and release status boundaries

- **Uploaded** means the ZIP commit exists under `uploads/`.
- **Validated** means the package passed archive/manifest/source-target checks.
- **Preflight passed** means backend/PostGIS tests, web tests and production build passed against the staged candidate.
- **Published** means the source commit and `releases/EMS-####/deployment-receipt.json` were pushed successfully.
- **CI-verified** means the subsequent EMS CI backend and web jobs passed on the published source.

A failed updater run intentionally does not produce a deployment receipt and must not start post-publication CI. A deletion-only inbox cleanup is a successful no-op and must not start release CI. Direct pushes, pull requests and deliberate manual CI runs retain their independent CI behavior. Backend and web failure logs are retained as Actions artifacts.

### 4.6 Failed release recovery

1. Open the failed **Update and set up** run and read the first failing step, not just the final summary.
2. Download its 90-day failure-diagnostics artifact. Confirm the upload filename, archive SHA-256, checked-out `main` SHA, release sequence, HANDOFF base/revision and exact rejected path.
3. Do not rerun a package after changing repository source targets or workflow contracts unless the validation rules explicitly permit a retry. Rebuild the delta from the latest source when any targeted source file hash changed.
4. If the package was rejected before writes, the current source and registry remain unchanged. If a database migration started, read its completion state carefully before attempting another run; a database can be ahead of source if a later publish race fails.
5. Keep the failed ZIP in `uploads/` until the cause is understood. Move or delete it only as part of a deliberate cleanup/recovery commit; deletion-only events are ignored by Protocol v3.
6. A successful updater must be followed by EMS CI. Do not declare a release CI-verified based only on the updater's success.

### 4.7 One-time HANDOFF cleanup behavior (EMS-0008)

Earlier Protocol-v3 releases retained overlapping HANDOFF edits in nested collapsible comparison blocks so concurrent text would not be discarded. Those preserved blocks made section 4 difficult to read. EMS-0008 uses a narrowly scoped, one-time `clean-replace-with-backup` HANDOFF strategy, permitted only for sequence 8 / HANDOFF revision 8 from the EMS-0007 baseline. Before replacing the current document, the updater stores the exact current live bytes at `releases/EMS-0008/HANDOFF-BEFORE-CLEANUP.md`. The clean root HANDOFF is then published with its revision-8 marker. The backup remains available in Git history for audit; no retained historical text is silently thrown away.

All subsequent releases return to the ordinary `git-three-way` HANDOFF merge. The one-time cleanup exception must not be reused or generalized.

### 4.8 Workflow maintenance and historical protocols

Workflow files under `.github/workflows/` are protected companion files and are installed separately through the GitHub web UI; routine application ZIPs must not target `.github/` paths. The Protocol-v3 updater is the only supported inbox processor. The legacy `.github/workflows/uploads-intake.yml` schema-v2 bridge is retired and must not be reintroduced.

Protocol-v1 and Protocol-v2 root `ems-update.zip` instructions are historical only. They explain EMS-0001 through EMS-0006 and prior recovery events; do not follow those steps for a current release. There is no root staging archive, manual unzip step or manual **Apply update** action in the normal Protocol-v3 flow.

### 4.9 Release folder layout

```text
uploads/
  EMS-0009-next-release-title.zip       # temporary pending package only

releases/
  EMS-0005/
    CHANGELOG.md
    PIPELINE-AUDIT.md
    release-manifest.json
    deployment-receipt.json             # when published by a receipt-aware updater
  EMS-0006/
    CHANGELOG.md
    PIPELINE-AUDIT.md
    release-manifest.json
    deployment-receipt.json             # when published by a receipt-aware updater
  EMS-0007/
    CHANGELOG.md
    RELEASE-AUDIT.md
    release-manifest.json
    deployment-receipt.json
  EMS-0008/
    CHANGELOG.md
    RELEASE-AUDIT.md
    release-manifest.json
    HANDOFF-BEFORE-CLEANUP.md            # one-time exact pre-cleanup backup
    deployment-receipt.json             # generated after successful publication
```

Some early releases predate receipt generation and therefore may not have a deployment receipt. Do not fabricate one. The updater migrates only real, validated legacy receipts and creates a new receipt for each release processed under the new contract.

## 5. Architecture & Invariants

### 5.1 Key files

```text
.github/workflows/update-and-setup.yml   versioned uploads inbox; auto validation/preflight/database/publish (Protocol v3)
.github/workflows/ci.yml                 PostGIS backend tests + web tests/build + release-receipt gate and retained diagnostics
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
web/src/App.jsx                           authentication, session, nav and screen mapping; universal About EMS control
web/src/components/ems_version.jsx        customer About EMS dialog and Platform version panel
web/src/components/release_manager.jsx     platform-admin shared release selector and queued deployment UI
.github/workflows/deploy-release.yml      separately installed protected Vercel production deployment workflow
version.json                              sole application release/version authority (version, sequence, backend_build)
backend/backend_version.js                validates version.json and builds the public /api/version payload
.ems-project.json                         Protocol-v3 project/release/HANDOFF registry (not a duplicate app version authority)
AGENTS.md                                 permanent AI engineering and safety rules
PROJECT_MAP.md / project-map.json         human-readable and machine-readable source-location map
scripts/check-project-map.mjs             rejects missing, escaping, duplicate or non-file map paths
docs/architecture/INVARIANTS.md            tenancy, authorization, clinical privacy and data invariants
docs/operations/UPDATE_PROCESS.md          current GitHub web upload and recovery runbook
docs/decisions/0001-single-live-source-versioning.md  accepted single-live-source/versioning decision
docs/roadmap/ROADMAP.md                    current acceptance gates and next steps
backend/platform_release_manager.js       GitHub App token, verified release receipt catalog and workflow dispatch
web/src/api.js                            API client/session token handling
web/src/consoles/*.jsx                    application screens/shared UI
uploads/                                  temporary versioned package inbox only (Protocol v3)
releases/EMS-####/                         canonical changelog, release audit, manifest and deployment receipt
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
backend/tests/*.test.js                    backend integration tests (currently eight test files, including EMS-0013 version-source and project-map checks)
```

### 5.1.1 Single live source and version authority

- `main` contains one active application source tree. Old releases are not cloned into runnable version directories and are not retained as duplicate frontend/backend/database source trees.
- `releases/EMS-####/` contains release metadata and evidence only: changelog, release manifest and deployment receipt, plus narrowly justified audit/backup files generated by the updater. It is not a second application tree.
- Root `version.json` is the one application-version authority: `version` (`EMS-####`), matching integer `sequence`, and the separate positive `backend_build` marker. The backend imports this file and validates its internal consistency before serving `/api/version`.
- `.ems-project.json` is the updater's project/sequence/HANDOFF registry. Protocol v3 updates it with `project_registry.mode: merge_current`; preserve its runtime receipt and protocol fields. It is not a place to independently label a different running application version.
- The archive filename, manifest release ID/sequence, `version.json`, backend response and published receipt must match. The existing Release Manager validates the receipt against backend source and the live `/api/version`; do not remove or bypass it.
- Because the backend Vercel service uses `backend/` as its root while `version.json` lives at repository root, the existing Vercel backend project must have **Include source files outside of the Root Directory** enabled. Verify this setting before publishing this import-based version change; its current dashboard state is unverified.
- EMS-0013 is a no-DDL structural/version-authority migration. It keeps the existing backend build marker at 20 and does not change authentication, authorization, RLS, account-reset behavior or operational features.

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

Socket.IO code exists for non-Vercel hosting but is not active as a long-lived service on Vercel. The deployed app continues to use REST polling (Dispatch/Field approximately every 10 seconds; OPS approximately every 15 seconds per current source notes). R6 Phase 1 adds a server-generated `X-Server-Time` header and a Dispatch-only freshness indicator that reports last successful incident/unit sync, marks data stale after 30 seconds and shows recent polling failures. **R9 decision (EMS-0012):** target Vercel Functions WebSockets with managed Redis Pub/Sub, initially evaluating Upstash REST/SSE `SUBSCRIBE`/`PUBLISH`; the socket carries only metadata-only invalidation hints, while REST/PostgreSQL remain authoritative. Polling and stale state remain permanent fallback/reconciliation. R9 runtime Phase A is gated on recorded R7 Reports and R8 Audit Trail manual acceptance; EMS-0012 does not activate sockets, provision Redis or change runtime behavior.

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
| Platform | tenant/account management; `GET /platform/releases`; `POST /platform/releases/deploy` | Platform admin only; the Release Manager queues verified forward-only shared deployments and cannot read calls/charts. |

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
| Vercel backend | `EMS_RELEASE_GITHUB_APP_ID` | GitHub App ID used by the server-side Release Manager. |
| Vercel backend | `EMS_RELEASE_GITHUB_APP_INSTALLATION_ID` | Repository installation ID for the Release Manager GitHub App. |
| Vercel backend | `EMS_RELEASE_GITHUB_APP_PRIVATE_KEY` | GitHub App PEM private key; secret value only, never record it here. |
| GitHub Actions secrets | `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Vercel CLI production deployment credentials; secret values are not recorded here. |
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

EMS CI #35 on `75d3318bb58a88c11a6b9d744eb779474c9eae0d` was a historical failure on the EMS-0005 base: backend/PostGIS passed; web Vitest failed because `findByText("Critical")` matched the priority cell and badge; production build was not reached. EMS-0006 corrected that selector and removed arbitrary `detail.reason` free text from Audit Trail metadata. Those corrections were included in later published sources. The latest post-EMS-0008 run reviewed was **EMS CI #45 on `94107c0d787e803c755e973f4c585935083017c2`**, with backend/PostGIS and web tests/build green. R7 metric definition/tenant/privacy and R8 roles/hash-chain/privacy/browser acceptance remain open and are not closed by CI alone. EMS-0010's Release Manager candidate checks are separate and have not yet run in hosted CI.

### 9.3 Test safety

The EMS-0013 source-map/version checks are also part of backend test discovery: `backend/tests/version-source.test.js` verifies root `version.json` against the public backend version module, and `backend/tests/project-map.test.js` executes `node scripts/check-project-map.mjs`. From repository root, the standalone check is `node scripts/check-project-map.mjs`; from the backend directory, run `npm test` to include both regression tests.

### 9.3.1 Existing destructive-test safety

Backend tests can execute `DROP SCHEMA public CASCADE` and may reset the `ems_app_runtime` password. Use only the disposable CI/test database. A mocked test cannot prove RLS, grants, transactions or race behaviour; run database changes against real PostgreSQL/PostGIS.

### 9.4 CI trigger semantics

The update workflow writes commits using `GITHUB_TOKEN`; a normal push-triggered workflow is not relied upon for the generated “Apply update” commit. CI instead uses the `workflow_run` trigger after a successful **Update and set up** workflow. The push/PR triggers ignore ZIP-only uploads and edits to `ci.yml` itself. Do not put CI workflow files in a routine update ZIP.

### 9.5 Browser verification

jsdom does not calculate layout or prove pointer/touch geometry. Use a real desktop and phone browser to check size, clipping, scroll, z-index, keyboard/focus, draft preservation and map redraw. A successful build does not prove those behaviours.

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

The following Bash sequence reproduces the two CI jobs locally when Node 26 and Docker are installed. It creates a dedicated database/container rather than using `backend/docker-compose.yml`'s `ems_dispatch` application database:

```bash
set -Eeuo pipefail

docker rm -f ems-ci-postgis >/dev/null 2>&1 || true
docker run -d --name ems-ci-postgis \
  -e POSTGRES_USER=ems_app \
  -e POSTGRES_PASSWORD=ems_ci_only_password \
  -e POSTGRES_DB=ems_dispatch_test \
  -p 5432:5432 \
  postgis/postgis:16-3.4 >/dev/null
cleanup() { docker rm -f ems-ci-postgis >/dev/null 2>&1 || true; }
trap cleanup EXIT

until docker exec ems-ci-postgis pg_isready -U ems_app -d ems_dispatch_test >/dev/null 2>&1; do
  sleep 2
done

# Backend: real PostgreSQL/PostGIS integration tests; destructive to this DB.
(
  cd backend
  npm ci --no-audit --no-fund
  TEST_DATABASE_URL='postgres://ems_app:ems_ci_only_password@127.0.0.1:5432/ems_dispatch_test' npm test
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
find backend -type f -name '*.js' -print0 | xargs -0 -n1 node --check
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
MIGRATION_DATABASE_URL='postgres://<migration-user>:<password>@127.0.0.1:5432/<fresh-db>' \
RUNTIME_DB_PASSWORD='<disposable-runtime-password>' npm run migrate
```

For an **existing-schema upgrade** against its own disposable restored database, use the current `backend/scripts/run_upgrade.js` entry point:

```bash
cd backend
MIGRATION_DATABASE_URL='postgres://<migration-user>:<password>@127.0.0.1:5432/<upgrade-db>' \
node scripts/run_upgrade.js
```

Run the upgrade a second time against the same disposable database to verify idempotency. The runner requires `MIGRATION_DATABASE_URL`, uses a 15-second connection timeout and 120-second statement timeout, and applies `UPGRADE_SQL` plus `UPGRADE_DISPATCH_SQL` in one transaction with rollback on failure. For a real migration change, build the starting database from the prior release's schema/source first; then apply the candidate upgrade. Do not substitute a fresh-database run for an existing-database upgrade test.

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

### 10.10 No realtime push on Vercel — P2, transport decision complete; implementation gated

EMS-0012 selects Vercel Functions WebSockets with managed Redis Pub/Sub (initial proof of concept: Upstash REST/SSE Subscribe/Publish). The transport decision is complete; no runtime code or infrastructure is activated. Begin R9 Phase A only after the R7 Reports and R8 Audit Trail acceptance matrix in §9.8 is completed and recorded. Polling and the stale-data indicator remain the permanent fallback.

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

Owner reported that Team Users/Units/Vehicles/Places, OPS fields and panels, Schedule Start On/date/time pickers and selected states, and the map key were still difficult to read in Light mode after the earlier CSS-only package. The combined R17 source delta replaces hard-coded theme constants in Team, OPS and Schedule with semantic `--ems-*` variables, improves accent/status contrast and selected surfaces, styles native date/time picker fields and selected values, and makes Leaflet controls/map key panels readable. `dispatch_console.jsx` also gives the white unsaved-call marker a visible key treatment. The supplemental stylesheet remains loaded after `appearance.css`. This is source implementation, not visual acceptance: verify all named screens in both themes on desktop and an actual phone, including native calendar/time popup behavior, focus, hover, disabled/selected controls, Leaflet stacking, scrolling and map resize. Add/retain the screenshot/device result in §14 only after real-browser observation. No source or build test proves native picker visuals.

### 10.21 Field Personnel assignment and driver eligibility — P1, implementation and migration published in EMS-0001; EMS-0002 owner-reported working; operational QA open

Team person details no longer expose crew-unit or seat mutation controls or call assignment endpoints. The personnel view shows current unit designation, Driver/Non-driver role and the actual fleet vehicle number joined through the current unit's `fleet_vehicle_id`; assignment values are read-only and OPS remains the unit/seat assignment surface. Team adds an independent `can_drive` Yes/No control for field personnel; new staff default to No. EMT, AEMT and paramedic staff can become Drivers when explicitly eligible. The MVO-forced-driver rule is removed from shared unit placement, seat changes, schedule creation/editing and schedule application. `placeCrewMember`, direct seat change and schedule endpoints read the permission under row locks; eligibility changes are serialized against assignment/schedule changes, and the active-driver unique index remains in force. Disabling eligibility is refused while current/future Driver duties exist. Removing a field role also removes the current unit assignment and clears drive eligibility; future scheduled Driver shifts must first be changed.

`UPGRADE_SQL` adds `crew_members.can_drive BOOLEAN NOT NULL DEFAULT FALSE`. On the first run only, it preserves legacy MVO driver eligibility and every current active or future scheduled Driver, while all other staff default to No. A later rerun does not reapply the backfill over administrator choices. No new table is introduced; the existing `crew_members` RLS policy and table-level runtime grants remain the boundary. New tests cover eligible EMT/paramedic Driver use, ineligible placement and seat-change rejection, current/future scheduled eligibility locks, field-role removal, and repeatable migration preservation. Static checks passed in this preparation environment; the PostgreSQL/PostGIS integration test and actual restricted-role/RLS behavior still require CI against a disposable database.

### 10.22 EMS-0001 backend CI regression — P1, corrected in EMS-0002 [owner report]

The nullable `field_level` update must use explicit PostgreSQL text casts for the repeated `$1` parameter in both `field_level = $1::text` and `CASE WHEN $1::text IS NULL`. The supplied CI log showed the resulting `42P08` in the field-role removal path; the same path caused failures in both `auth-admin.test.js` and `manning.test.js`. The other reported failures were primarily fixture cascades: (a) move the explicitly eligible EMT into Driver when the MVO becomes non-driver so Medic 1 remains available; (b) keep future shifts non-overlapping, test the denied Driver paths at separate times, then delete temporary shifts; (c) use the non-driving MVO for the 403 vehicle-check assertion and the eligible EMT Driver for the 201 assertion; (d) allow vehicle swap/check completion before downstream in-use vehicle assertions. EMS-0002 changes `backend/backend_routes_admin.js`, `backend/server.js` (health marker 16→17), and `backend/tests/auth-admin.test.js`; `manning.test.js` already exercises the field-role-removal path and needs no source change. The owner reports EMS-0002 worked; exact run details were not supplied. Keep backend verification evidence in §9.2/§14 and complete R18 browser/operational acceptance before closing.


### 10.23 Reports response metrics and call drill-down — P1, implemented in EMS-0003; CI/acceptance pending

The pre-R7 Reports API computed intervals from `unit_status_history` and offered aggregate response metrics only; there was no reporter-only per-call timeline. R7 now calculates dispatch from `call_received_at`→`dispatched_at` (with first `unit_assigned` event fallback), turnout from the assignment time→the same unit's first `unit_en_route`, travel from that unit's en-route→on-scene events, and total response from call received→first on-scene event. `unit_status_history` must not be substituted for the immutable timeline. Missing taps remain NULL. The new `GET /reports/calls/:id/timeline` endpoint is restricted to the REPORTERS role group and tenant-scoped; it omits patient/contact/address/chart/free-text note fields. Reports UI uses shared `--ems-*` theme tokens and adds recent calls with a timeline drill-down. EMS-0003 adds a backend test with deliberately misleading status-history decoys and tests role/tenant isolation, plus a UI interaction test. It introduces no DDL; manifest `requires_database: false`. Full Postgres/PostGIS CI, web Vitest/build, browser Light/Dark and phone QA remain pending; do not close this issue until those pass and the owner accepts the display.

### 10.24 Audit Trail navigation and semantic theme tokens — P1, implemented in EMS-0004; EMS-0006 metadata redaction correction prepared, acceptance pending

The source already had `GET /audit` and `GET /audit/verify`, restricted to `compliance_officer` and `read_only_auditor`, with tenant RLS, `auditView()` read logging, cursor filtering and hash-chain verification. There was no first-class Audit Trail destination. EMS-0004 adds the web screen/navigation and UI tests without new backend routes or DDL. During R8 review, `reports_console.jsx` and the new Audit console referenced `--ems-*` tokens that were not defined. EMS-0004 adds the missing semantic dark/light tokens while rebasing both stylesheets on the exact post-EMS-0001 payload hashes; this preserves all previously published R17 Team/OPS/Schedule/map/date-time fixes. Future releases must use the post-EMS-0001 hashes recorded in the EMS-0004 manifest and must not use the original `EMS-main.zip` stylesheet versions as a current base. Verify only the two API-authorized roles see the screen; backend role enforcement remains authoritative. Inspect filters/paging, verify-chain results, audit-of-audit reads, metadata-only detail rendering and Light/Dark phone/desktop display. EMS-0006 removes the arbitrary free-text `detail.reason` from display and adds a regression assertion that `detailSummary({ reason: ... })` returns only `Recorded metadata`; this correction is prepared but awaits hosted Vitest/build/CI and owner acceptance. Investigations is retained as demo-only and explicitly labeled; do not treat illustrative cases as live case records.


### 10.25 R7/R8 CI regression evidence — P1, EMS-0007 test-order correction passed CI; operational acceptance pending

EMS CI #38 on cleanup commit `38c0277c782712a1ba221550cd22fe441464401e` passed backend/PostGIS and failed web Vitest at `render.test.jsx:781`: the test expected `/Medic 8/` before clicking **View timeline**. The test mock supplies `Medic 8` through `GET /reports/calls/:id/timeline`, while the initial Reports summary is a separate endpoint. The component renders `event.unitDesignation` only inside the opened timeline, so the test assertion was premature. EMS-0007 moves the `findByText(/Medic 8/)` assertion until after **View timeline** is clicked and **Call timeline** appears. This is a test-order change, not a Reports component code change. The owner confirms EMS-0007 and its EMS CI completed successfully. Retain the separate R7 metric-definition and R7/R8 tenant/role/privacy and desktop/phone browser acceptance gates until recorded.

### 10.26 Candidate tests before production publication — P1, Protocol v3 installed

The installed Protocol-v3 updater validates and stages candidate source, runs the full backend/PostgreSQL 16 + PostGIS suite and web/Vitest + Vite production build before a manifest-required production migration or source publication. It fails closed when any candidate test/build fails. This guard applies to future schema-v3 releases; it does not retroactively repair R7/R8 until the corrected EMS-0007 candidate passes.

### 10.27 Upload inbox and post-update CI event handling — P1, Protocol v3 installed; canonical release receipts introduced in EMS-0008

The Protocol-v3 updater filters push diffs to added/copied/modified/renamed direct `uploads/*.zip` paths; a deletion-only push is a successful no-op. Exactly one pending archive is allowed. On successful release publication it deletes the source ZIP from the current inbox tree and writes `releases/EMS-####/deployment-receipt.json`; on failure it retains the ZIP and diagnostics. The CI companion previously treated every successful updater workflow run—including deletion-only no-ops—as a reason to start tests. EMS-0007 added a publication gate requiring a new processed receipt after the updater event head before backend/web jobs run. EMS-0008 moves the gate to `releases/EMS-####/deployment-receipt.json` and migrates existing receipts into their canonical per-release folders. Therefore cleanup no-ops do not create redundant CI runs, while real published releases still receive post-publication verification. The upload commit is public Git history even after latest-tree deletion; never store secrets or operational data in a release package.

### 10.28 Audit Trail detail may expose arbitrary reason text — P1, source correction included in later published source; CI passed on EMS-0008, privacy/owner acceptance pending

`web/src/consoles/audit_console.jsx` previously appended arbitrary `detail.reason` text to the UI. A free-text reason can contain sensitive identifiers or narrative. EMS-0006 omits the field entirely and adds a regression assertion proving arbitrary reason text produces only the neutral `Recorded metadata` summary. The post-EMS-0008 EMS CI #45 run passed; retain the independent role/privacy/browser acceptance gate. Verify the backend response remains metadata-only and continue using invented audit fixtures only.

## 11. Roadmap

### R6 Dispatch freshness and duplicate-action guard — Phase 1 applied; browser QA open

R6 Phase 1 adds a server-generated `X-Server-Time` response header, exposed through CORS; the Dispatch-only shell tracks `/incidents` and `/units` refreshes, shows the last server sync, flags data older than 30 seconds and displays refresh failures. Identical in-flight incident/unit lifecycle writes are coalesced, and the initiating button/select is temporarily disabled during a pending write. This is client-side protection only; database row locks and uniqueness remain authoritative. The existing Dispatch API helper already throws the server's `{ error }` message and the screen renders it. The R6 Phase 1 update was applied at `dc74f1b`; EMS CI #12 passed. **Phase 2 is owner-reported applied in EMS-0009**: the dispatch queue now uses only explicit `capability_needed` values (BLS/ALS/CCT), flags missing/invalid care levels, suppresses automatic recommendations until corrected, and requires explicit selection before saving affected existing incidents. The EMS-0009 package added focused regression tests and a 13-assertion Node smoke check; hosted candidate preflight/CI evidence is not independently verified here. Real-browser/phone QA remains pending.

### Current release / near-term

**Latest applied source release: EMS-0013 / sequence 13; HANDOFF revision 13.** `.ems-project.json` records the release as applied. Its permanent receipt records archive `EMS-0013-single-live-source-structure-r2.zip`, SHA-256 `b2fbdae4e51439aed9ad916e34c3fc455ff1d36e4f678c300ff0bebd8e237dc6`, updater run `48204549231`, no database migration and successful backend/PostGIS + web tests + production build. Follow-up EMS CI #72 passed. Root `version.json` reports EMS-0013 / sequence 13 / backend build 20, and `backend/backend_version.js` imports that authority. The live production `/api/version`, current Vercel deployment and owner/browser acceptance remain unverified. **EMS-0014 documentation/continuity reconciliation:** advances the shared app-version/release sequence 13→14 and HANDOFF revision 13→14 so the manifest, version authority and project registry remain aligned; backend build marker stays 20. It corrects current release status in HANDOFF, roadmap, versioning decision, deployment runbook and update process. It declares `requires_database: false`; no SQL/DDL, permission changes, account reset, Redis provisioning or operational runtime feature changes. The Vercel backend Root Directory/outside-root setting must be verified before the next production deployment because the backend imports root `version.json`. R9 runtime Phase A remains blocked until R7 Reports and R8 Audit Trail owner acceptance in §9.8 is recorded. Company-specific version assignments remain deferred until isolated company deployments exist (R19).

| # | Item | Status / acceptance |
|---|---|---|
| **R2** | Enforce roles on dispatch routes | **Deferred by owner.** Do not implement during current development phase. Revisit before real-data/operational use after agreeing the role matrix and field redaction. |
| **R3** | Complete backend test discovery and add CI | **Complete [owner].** Owner reports backend/PostGIS, web tests and production build passed after the corrected files. Exact test totals not supplied. |
| **R4** | Refresh secondary documentation | **Complete.** `README.md`, `DEPLOYMENT.md`, `backend/README.md` and `HANDOFF.md` applied in commit `847cad8`. |
| **R5** | Harden update pipeline | **Applied [owner].** Corrected archive published in `edd75fd`; owner reports Update and set up and EMS CI passed. Database upgrade behavior remains unverified because setup was unchecked for the no-DDL release. |
| **R6** | Dispatch console reliability UI | **Phase 1 applied** at `dc74f1b`; Update and set up #28 and EMS CI #12 succeeded. **Phase 2 applied [owner report] in EMS-0009:** uses explicit BLS/ALS/CCT capability, removes priority inference, suppresses recommendations for missing/invalid capability and requires explicit correction before saving an affected incident. Exact hosted receipt/CI evidence still needs verification. Desktop/phone browser QA remains open. |
| **R7** | Reports from call timeline | **Source included in EMS-0003; EMS CI #35 backend passed, web test failed at a duplicate-label assertion. EMS-0006 fixes the test selector; hosted verification pending.** Response metrics use call received/dispatched times plus `incident_events` paired with `incident_unit_assignments`; Reports has recent calls and reporter-only per-call timeline, with no PHI/address/narrative fields. Uses semantic theme tokens. No DDL. EMS CI #35 identifies the current web failure as a duplicate-label test query; the Reports runtime is not implicated by that assertion. EMS-0006 corrects the query. Verify backend/PostGIS, web tests/build, tenant/role privacy and real desktop/phone Dark/Light behavior. See §5.8, §7, §9.8, §10.23 and §10.25. |
| **R8** | Audit-trail screen and Investigations decision | **Source included in EMS-0004; EMS-0006 removes arbitrary free-text `detail.reason` from the Audit Trail summary and adds regression coverage. Hosted verification/privacy acceptance pending.** Adds a role-filtered Audit Trail screen for compliance officer/read-only auditor, filters and cursor paging over existing API, chain verification display, detail view and shared Dark/Light semantic tokens. Existing backend route tests cover authorization/tenant isolation/hash verification; new web tests cover the UI. No DDL. EMS-0006 removes the raw `detail.reason` text and adds regression coverage; hosted test and privacy acceptance remain pending. Investigations remains clearly demo-only until a real case-management design exists. |
| **R9** | Realtime decision | **Decision complete in EMS-0012:** Vercel Functions WebSockets + managed Redis Pub/Sub, initially Upstash REST/SSE Subscribe/Publish; metadata-only invalidation hints; REST/PostgreSQL authoritative; polling retained as fallback. **Runtime proof-of-concept is gated** on recorded R7/R8 acceptance; no sockets or Redis infrastructure activated by EMS-0012. |
| **R10** | Mutual-aid screen/wiring | Build screen and connect existing grant routes. |
| **R11** | Separate MFA encryption key | Versioned `MFA_ENCRYPTION_KEY` and safe migration. |
| **R12** | Replace public free geo services | Reliable/contracted or self-hosted maps/routing/geocoding; caching and fallback. |
| **R13** | Vehicle-bound location | Vehicle device registration/credentials, vehicle-keyed endpoint and map location. |
| **R14** | Reconcile units when a call frees them | Empty unit becomes out of service and releases its vehicle after completion/cancel/release; fix fixtures. |
| **R15** | Better address matching/intersections/reverse geocoding | Nearest address for dropped pin, intersection/query matching, provider if needed, unresolved-search logging. |
| **R16** | New Call window controls/title contrast | Implemented and visible; verify end-to-end state transitions, draft preservation, title contrast, map resize, focus, z-index, desktop/mobile. |
| **R17** | Light-mode contrast across the application | **Source changes published in EMS-0001; visual acceptance pending.** Team Users/Units/Vehicles/Places and detail panels, OPS fields/panels, Schedule Start On/date/time fields and selected states, general input/selection contrast, Leaflet controls and map key were changed to semantic theme tokens/explicit Light rules. Verify both themes on desktop and an actual phone; do not close until native picker/map visuals and owner acceptance are recorded. See §10.20 and §9.8. |
| **R18** | Field Personnel assignment details and driver eligibility | **Source and database migration published in EMS-0001; EMS-0002 backend correction applied per owner report.** Team assignment values are read-only (unit, Driver/Non-driver, physical vehicle number); OPS owns crew/seat changes. Employee-level `can_drive` allows eligible EMT/AEMT/paramedic drivers, while the server rejects ineligible live/scheduled driver assignments. Owner reports EMS-0002 worked; exact CI run/commit/test totals were not supplied. Complete R18 end-to-end OPS/personnel acceptance and retain all role/RLS tests. See §10.21, §10.22 and §9.8. |
| **R19** | Company-isolated releases | Stage 2 after Release Manager Stage 1. Requires independently deployable Vercel projects/domains, reliable tenant/company-to-deployment resolution before serving the app, an explicit per-company deployment registry and tested database/schema compatibility. Do not enable a company selector or change a company version label until this routes the company to separately deployed code. |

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
16. Application version is a deployment fact, not a per-company editable label. Until isolated Vercel projects/domains and tenant routing are implemented, every company on the shared project receives the same release.
17. A production deployment can only target an exact, permanently receipted published release with successful candidate preflight and `requires_database: false`; normal Release Manager flow is strictly forward-only and protected by the platform session plus a scoped GitHub App. No casual rollback or arbitrary commit deployment.
18. After the EMS-0010 bootstrap, Vercel Git integration is configured to **Only build preview**; protected Vercel CLI workflow performs shared production deployments selected by the platform admin. Do not silently restore auto-production Git deploys while the version selector is the release-control surface.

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
3. R9 transport direction is selected in EMS-0012. Before runtime Phase A, record R7/R8 owner acceptance and run the gated hosted WebSocket/Redis proof of concept with synthetic data.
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
<summary>Concurrent HANDOFF edits retained — EMS-0014 (overlap 1)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0013 (overlap 1)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
&amp;lt;details&amp;gt;
&amp;lt;summary&amp;gt;Concurrent HANDOFF edits retained — EMS-0012 (overlap 1)&amp;lt;/summary&amp;gt;

&amp;lt;pre&amp;gt;
CURRENT MAIN VERSION (preserved)
&amp;amp;lt;details&amp;amp;gt;
&amp;amp;lt;summary&amp;amp;gt;Concurrent HANDOFF edits retained — EMS-0011 (overlap 1)&amp;amp;lt;/summary&amp;amp;gt;

&amp;amp;lt;pre&amp;amp;gt;
CURRENT MAIN VERSION (preserved)
&amp;amp;amp;lt;details&amp;amp;amp;gt;
&amp;amp;amp;lt;summary&amp;amp;amp;gt;Concurrent HANDOFF edits retained — EMS-0010 (overlap 1)&amp;amp;amp;lt;/summary&amp;amp;amp;gt;

&amp;amp;amp;lt;pre&amp;amp;amp;gt;
CURRENT MAIN VERSION (preserved)
| 2026-12-07 | **Update protocol v2.1 conflict-preserving HANDOFF reconciliation [workflow]** | Replaces the protocol-v2 hard-stop on overlapping HANDOFF edits. The updater strips/recreates the machine metadata marker separately; clean changes merge normally; overlapping edits are retained in escaped collapsible blocks showing current `main`, incoming release and common base. Source-target SHA-256 protection, database-before-source ordering and no-partial-write validation remain unchanged. The installed workflow companion must be updated once; the existing EMS-0001 archive can then be rerun without rebuilding or reuploading it. Synthetic conflict and clean-merge validator tests passed locally; live Actions/PostGIS CI remains to be confirmed. |

INCOMING RELEASE VERSION EMS-0010 (preserved)
| 2026-12-07 | **EMS-0009 R6 Phase 2 dispatch care-level validation applied [owner report]** | Owner explicitly reports the EMS-0009 dispatch capability package was successfully applied approximately two hours before the Release Manager numbering correction. Package filename `EMS-0009-dispatch-capability-validation.zip`, SHA-256 `737474264eac1343cd2ce645ad088d5cea6f249522a53e87a0d51cc0c3cc48ad`; sequence 8→9 and HANDOFF revision 8→9. Exact GitHub apply commit, updater run ID, permanent receipt, candidate test totals and post-publication EMS CI run were not independently retrievable from the public GitHub pages during EMS-0010 preparation; treat those details as unverified until the receipt is inspected.

INCOMING RELEASE VERSION EMS-0011 (preserved)
| 2026-12-07 | **EMS-0011 Release Manager Actions form and identity attribution prepared** (source provenance `94107c0d787e803c755e973f4c585935083017c2`; sequence 10→11; HANDOFF 10→11; no DDL) | Corrects the protected `.github/workflows/deploy-release.yml` manual form: `release_id` is now a GitHub Actions `choice` dropdown (`latest-published`, `EMS-0010`, `EMS-0011`); `requested_by` is removed from `workflow_dispatch`. Manual runs record the actual GitHub actor (`github.actor` / `github.actor_id`) automatically. Requests from EMS Platform Administration use `repository_dispatch` event `ems-release-deploy`, with the authenticated `req.platformAdmin.id` carried in `client_payload`; the user never chooses or types an administrator identity. `backend/platform_release_manager.js` now requests an installation token with repository Contents: write and calls the repository dispatch API. The existing GitHub App should add Contents: write, keep its existing Actions: write permission only during the transition, then remove Actions: write after EMS-0011 is live. Existing App ID, installation ID, private key, Vercel variables, Vercel project and Vercel Actions secrets are unchanged. Local checks actually run: `node --check` passed for all 6 changed backend `.js` files; `node --test backend/tests/platform-release-manager.test.js` passed 4/4; workflow parsed with PyYAML BaseLoader, `workflow_dispatch` contains only the `release_id` choice and no `requested_by`, repository_dispatch event type is correct, and every embedded Bash step passed `bash -n`. Full backend/PostGIS suite, full web/Vitest suite, production build, hosted updater preflight, post-publication EMS CI and real browser deployment test remain unrun. Exact live `main` HEAD and the EMS-0010 apply receipt were not independently retrieved; Protocol-v3 per-file hashes and the exact revision-10 HANDOFF base are the write guards. `requires_database: false`. The companion workflow must replace `.github/workflows/deploy-release.yml` separately before the EMS-0011 package upload. || 2026-12-07 | **EMS-0009 R6 Phase 2 dispatch care-level validation applied [owner report]** | Owner explicitly reports the EMS-0009 dispatch capability package was successfully applied approximately two hours before the Release Manager numbering correction. Package filename `EMS-0009-dispatch-capability-validation.zip`, SHA-256 `737474264eac1343cd2ce645ad088d5cea6f249522a53e87a0d51cc0c3cc48ad`; sequence 8→9 and HANDOFF revision 8→9. Exact GitHub apply commit, updater run ID, permanent receipt, candidate test totals and post-publication EMS CI run were not independently retrievable from the public GitHub pages during EMS-0010 preparation; treat those details as unverified until the receipt is inspected.

COMMON BASE VERSION (for comparison)
| 2026-12-07 | **EMS-0009 R6 Phase 2 dispatch care-level validation applied [owner report]** | Owner explicitly reports the EMS-0009 dispatch capability package was successfully applied approximately two hours before the Release Manager numbering correction. Package filename `EMS-0009-dispatch-capability-validation.zip`, SHA-256 `737474264eac1343cd2ce645ad088d5cea6f249522a53e87a0d51cc0c3cc48ad`; sequence 8→9 and HANDOFF revision 8→9. Exact GitHub apply commit, updater run ID, permanent receipt, candidate test totals and post-publication EMS CI run were not independently retrievable from the public GitHub pages during EMS-0010 preparation; treat those details as unverified until the receipt is inspected.
&amp;amp;lt;/pre&amp;amp;gt;
&amp;amp;lt;/details&amp;amp;gt;

INCOMING RELEASE VERSION EMS-0012 (preserved)

INCOMING RELEASE VERSION EMS-0013 (preserved)
| 2026-12-08 | **EMS-0013 single-live-source structure and version authority prepared** (base `320b26495e89f708f96d79557205f2b7fdb29d2e`; source sequence 12→13; HANDOFF 12→13; no DDL) | Adds root `version.json` (`EMS-0013`, sequence 13, backend build marker 20) and changes `backend/backend_version.js` to validate/import that sole application-version authority. Updates the real `/api/version` integration test to read the root authority instead of hardcoding a sequence and updates the company/platform version UI regression fixture to expect EMS-0013 / sequence 13 / build 20; adds version-source and project-map regression tests; creates `AGENTS.md`, `PROJECT_MAP.md`, `project-map.json`, `scripts/check-project-map.mjs`, architecture invariants, the single-live-source decision, update runbook and current roadmap; refreshes `README.md`, `DEPLOYMENT.md` and this HANDOFF. `.ems-project.json` is a Protocol-v3 `merge_current` signal for release `EMS-0013`, sequence 13, HANDOFF revision 13. `releases/` remains metadata-only; no application snapshots, new Vercel project, updater workflow replacement, Release Manager deletion, workflow-file change, SQL/DDL, database migration, permission change, account reset, patient/staff data or backend build-marker bump. Existing Release Manager and `deploy-release.yml` are retained because deployment validates receipt/backend/live version agreement. Required Vercel prerequisite: in the existing EMS backend project, enable **Include source files outside of the Root Directory** so the backend&amp;#x27;s static import of root `version.json` is bundled; dashboard value is unverified and must be checked before upload. Changed source files were read at verified main HEAD. Locally on Node v22.16.0: `node --check backend/backend_version.js`, `node --check backend/tests/api-client.test.js`, `node --check backend/tests/version-source.test.js`, `node --check backend/tests/project-map.test.js` and `node --check scripts/check-project-map.mjs` passed; `node --test backend/tests/version-source.test.js` passed 2/2 tests. The ZIP CRC, exact member set, manifest schema/filename/sequence, payload SHA-256 values, HANDOFF base hash and no-DDL/no-deletion constraints passed the package validator. A synthetic fixture exercised the project-map checker across 59 unique paths; the real-checkout project-map test remains for candidate CI. Node 22 is below the repository CI Node 26 version and is not a substitute for CI. Full backend/PostGIS integration tests, web Vitest tests/build, hosted candidate preflight, post-publication EMS CI, Vercel deployment and live `/api/version` were not run. Commands run: `node --check backend/backend_version.js`; `node --check backend/tests/api-client.test.js`; `node --check backend/tests/version-source.test.js`; `node --check backend/tests/project-map.test.js`; `node --check scripts/check-project-map.mjs`; `node --test backend/tests/version-source.test.js` (2/2 passed); `node --test backend/tests/project-map.test.js` in the synthetic 59-path fixture (1/1 passed). Commands not run against the actual full repository: `node scripts/check-project-map.mjs`; `cd backend &amp;amp;&amp;amp; npm ci &amp;amp;&amp;amp; npm test`; `cd web &amp;amp;&amp;amp; npm ci &amp;amp;&amp;amp; npm test &amp;amp;&amp;amp; npm run build` (the first requires the full source tree; the suites require CI-equivalent Node 26 and a disposable PostGIS service where applicable). `requires_database: false`; upload only after the Vercel prerequisite is verified.
&lt;/pre&gt;
&lt;/details&gt;

INCOMING RELEASE VERSION EMS-0014 (preserved)
| 2026-12-08 | **EMS-0013 single-live-source structure and version authority prepared [historical pre-upload snapshot]** (base `320b26495e89f708f96d79557205f2b7fdb29d2e`; source sequence 12→13; HANDOFF 12→13; no DDL) | Adds root `version.json` (`EMS-0013`, sequence 13, backend build marker 20) and changes `backend/backend_version.js` to validate/import that sole application-version authority. Updates the real `/api/version` integration test to read the root authority instead of hardcoding a sequence and updates the company/platform version UI regression fixture to expect EMS-0013 / sequence 13 / build 20; adds version-source and project-map regression tests; creates `AGENTS.md`, `PROJECT_MAP.md`, `project-map.json`, `scripts/check-project-map.mjs`, architecture invariants, the single-live-source decision, update runbook and current roadmap; refreshes `README.md`, `DEPLOYMENT.md` and this HANDOFF. `.ems-project.json` is a Protocol-v3 `merge_current` signal for release `EMS-0013`, sequence 13, HANDOFF revision 13. `releases/` remains metadata-only; no application snapshots, new Vercel project, updater workflow replacement, Release Manager deletion, workflow-file change, SQL/DDL, database migration, permission change, account reset, patient/staff data or backend build-marker bump. Existing Release Manager and `deploy-release.yml` are retained because deployment validates receipt/backend/live version agreement. Required Vercel prerequisite: in the existing EMS backend project, enable **Include source files outside of the Root Directory** so the backend&#x27;s static import of root `version.json` is bundled; dashboard value was unverified at preparation time; after source publication this is a prerequisite for production deployment, not for uploading the already-published EMS-0013 source. Changed source files were read at verified main HEAD. Locally on Node v22.16.0: `node --check backend/backend_version.js`, `node --check backend/tests/api-client.test.js`, `node --check backend/tests/version-source.test.js`, `node --check backend/tests/project-map.test.js` and `node --check scripts/check-project-map.mjs` passed; `node --test backend/tests/version-source.test.js` passed 2/2 tests. The ZIP CRC, exact member set, manifest schema/filename/sequence, payload SHA-256 values, HANDOFF base hash and no-DDL/no-deletion constraints passed the package validator. A synthetic fixture exercised the project-map checker across 59 unique paths; the real-checkout project-map test remains for candidate CI. Node 22 is below the repository CI Node 26 version and is not a substitute for CI. Full backend/PostGIS integration tests, web Vitest tests/build, hosted candidate preflight, post-publication EMS CI, Vercel deployment and live `/api/version` were not run. Commands run: `node --check backend/backend_version.js`; `node --check backend/tests/api-client.test.js`; `node --check backend/tests/version-source.test.js`; `node --check backend/tests/project-map.test.js`; `node --check scripts/check-project-map.mjs`; `node --test backend/tests/version-source.test.js` (2/2 passed); `node --test backend/tests/project-map.test.js` in the synthetic 59-path fixture (1/1 passed). Commands not run against the actual full repository: `node scripts/check-project-map.mjs`; `cd backend &amp;&amp; npm ci &amp;&amp; npm test`; `cd web &amp;&amp; npm ci &amp;&amp; npm test &amp;&amp; npm run build` (the first requires the full source tree; the suites require CI-equivalent Node 26 and a disposable PostGIS service where applicable). `requires_database: false`; upload only after the Vercel prerequisite is verified.
| 2026-12-09 | **EMS-0013 source publication and post-publication CI completed [verified]** (sequence 12→13; HANDOFF 12→13; no DDL) | Permanent receipt `releases/EMS-0013/deployment-receipt.json` records archive `EMS-0013-single-live-source-structure-r2.zip`, SHA-256 `b2fbdae4e51439aed9ad916e34c3fc455ff1d36e4f678c300ff0bebd8e237dc6`, updater run `48204549231`, publication timestamp `2026-12-09T01:25:56+00:00`, `requires_database: false`, and successful backend/PostGIS tests, web tests and production build. Follow-up EMS CI #72 passed. Root `version.json` is EMS-0013 / sequence 13 / backend build 20; `backend/backend_version.js` imports and validates it. The installed three-way merge preserved two overlapping HANDOFF edits. Vercel production deployment, outside-root source inclusion setting, live `/api/version` and browser/owner acceptance remain unverified. No SQL/DDL, permission change, account reset, Release Manager removal or protected workflow replacement occurred.

COMMON BASE VERSION (for comparison)
| 2026-12-08 | **EMS-0013 single-live-source structure and version authority prepared** (base `320b26495e89f708f96d79557205f2b7fdb29d2e`; source sequence 12→13; HANDOFF 12→13; no DDL) | Adds root `version.json` (`EMS-0013`, sequence 13, backend build marker 20) and changes `backend/backend_version.js` to validate/import that sole application-version authority. Updates the real `/api/version` integration test to read the root authority instead of hardcoding a sequence and updates the company/platform version UI regression fixture to expect EMS-0013 / sequence 13 / build 20; adds version-source and project-map regression tests; creates `AGENTS.md`, `PROJECT_MAP.md`, `project-map.json`, `scripts/check-project-map.mjs`, architecture invariants, the single-live-source decision, update runbook and current roadmap; refreshes `README.md`, `DEPLOYMENT.md` and this HANDOFF. `.ems-project.json` is a Protocol-v3 `merge_current` signal for release `EMS-0013`, sequence 13, HANDOFF revision 13. `releases/` remains metadata-only; no application snapshots, new Vercel project, updater workflow replacement, Release Manager deletion, workflow-file change, SQL/DDL, database migration, permission change, account reset, patient/staff data or backend build-marker bump. Existing Release Manager and `deploy-release.yml` are retained because deployment validates receipt/backend/live version agreement. Required Vercel prerequisite: in the existing EMS backend project, enable **Include source files outside of the Root Directory** so the backend&#x27;s static import of root `version.json` is bundled; dashboard value is unverified and must be checked before upload. Changed source files were read at verified main HEAD. Locally on Node v22.16.0: `node --check backend/backend_version.js`, `node --check backend/tests/api-client.test.js`, `node --check backend/tests/version-source.test.js`, `node --check backend/tests/project-map.test.js` and `node --check scripts/check-project-map.mjs` passed; `node --test backend/tests/version-source.test.js` passed 2/2 tests. The ZIP CRC, exact member set, manifest schema/filename/sequence, payload SHA-256 values, HANDOFF base hash and no-DDL/no-deletion constraints passed the package validator. A synthetic fixture exercised the project-map checker across 59 unique paths; the real-checkout project-map test remains for candidate CI. Node 22 is below the repository CI Node 26 version and is not a substitute for CI. Full backend/PostGIS integration tests, web Vitest tests/build, hosted candidate preflight, post-publication EMS CI, Vercel deployment and live `/api/version` were not run. Commands run: `node --check backend/backend_version.js`; `node --check backend/tests/api-client.test.js`; `node --check backend/tests/version-source.test.js`; `node --check backend/tests/project-map.test.js`; `node --check scripts/check-project-map.mjs`; `node --test backend/tests/version-source.test.js` (2/2 passed); `node --test backend/tests/project-map.test.js` in the synthetic 59-path fixture (1/1 passed). Commands not run against the actual full repository: `node scripts/check-project-map.mjs`; `cd backend &amp;&amp; npm ci &amp;&amp; npm test`; `cd web &amp;&amp; npm ci &amp;&amp; npm test &amp;&amp; npm run build` (the first requires the full source tree; the suites require CI-equivalent Node 26 and a disposable PostGIS service where applicable). `requires_database: false`; upload only after the Vercel prerequisite is verified.
</pre>
</details>
| 2026-12-07 | **EMS-0012 R9 realtime transport decision and public version metadata bump prepared** (owner-reported production EMS-0011 / sequence 11; source sequence 11→12; HANDOFF 11→12; no DDL) | Selects Vercel Functions WebSockets with managed Redis Pub/Sub, initially using Upstash REST/SSE `SUBSCRIBE` and `PUBLISH`, for best-effort invalidation hints only. REST routes and PostgreSQL remain authoritative; current polling and stale-data status remain permanent fallback/reconciliation. Redis Streams (`XREAD BLOCK`) is retained as an alternative if the POC needs replay or the SSE subscription proves inadequate; separate always-on host and third-party broker are deferred. The decision records authentication/ticket, tenant binding, receive-only sockets, no PHI in frames, reconnect, rate/connection caps, telemetry and hosted acceptance criteria. R9 runtime work remains blocked until R7 Reports and R8 Audit Trail owner acceptance in §9.8 is explicitly recorded. Changed source files: `HANDOFF.md` (revision 11→12), `backend/backend_version.js` (EMS-0012 / sequence 12; build marker remains 20), `backend/tests/api-client.test.js`, `web/src/__tests__/ems_version.test.jsx`, `docs/EMS-0012-R9-REALTIME-TRANSPORT-DECISION.md` (new), and `releases/EMS-0012/{CHANGELOG.md,RELEASE-AUDIT.md,release-manifest.json}` (new); `.ems-project.json` uses `merge_current`. No operational backend/frontend behavior changes, schema/DDL, RLS/grants, roles, Vercel variables, Redis provisioning or health-marker change. The release metadata field in `/api/version` advances to EMS-0012. First candidate attempt was rejected by the owner-provided updater log at `backend/backend_version.js` due to SHA-256 mismatch, before repository payload writes. The candidate mistakenly reused three pre-EMS-0011 base hashes. Corrected guards now match EMS-0011 payload hashes: backend version `73318d061942aa81545b8ef78b2db55c4657860fd252e8a47b802ea3edfa224f`; backend API client tests `934c39283a0770447c4881f446a211282ed01eeaa28fcaee66f536698bcb16d4`; web version tests `b84a920c28f3489c822e9874bc26e4162f58559afb485c8cb3b8016dcd81dbee`. Exact EMS-0011 HANDOFF base still matches. Full live `main` SHA remains unverified. The targeted backend version-module syntax/smoke check was run; the full app suites were not run locally; hosted updater candidate preflight/web build/CI and publication remain pending. Current live `main` SHA and EMS-0011 permanent receipt remain unverified by public GitHub/API transport; Protocol v3 must reject before writes unless the live registry is EMS-0011 / HANDOFF revision 11 and the HANDOFF target hash matches. |
| 2026-12-07 | **EMS-0011 Release Manager Actions form and identity attribution applied [owner report]** (source provenance `94107c0d787e803c755e973f4c585935083017c2`; sequence 10→11; HANDOFF 10→11; no DDL) | Corrects the protected `.github/workflows/deploy-release.yml` manual form: `release_id` is now a GitHub Actions `choice` dropdown (`latest-published`, `EMS-0010`, `EMS-0011`); `requested_by` is removed from `workflow_dispatch`. Manual runs record the actual GitHub actor (`github.actor` / `github.actor_id`) automatically. Requests from EMS Platform Administration use `repository_dispatch` event `ems-release-deploy`, with the authenticated `req.platformAdmin.id` carried in `client_payload`; the user never chooses or types an administrator identity. `backend/platform_release_manager.js` now requests an installation token with repository Contents: write and calls the repository dispatch API. The existing GitHub App should retain Contents: write for repository dispatch; remove the unused Actions: write permission after verifying no workflow step needs it. The owner reports the App and Vercel credentials are already configured; exact permission state was not independently inspected. Existing App ID, installation ID, private key, Vercel variables, Vercel project and Vercel Actions secrets are unchanged. Local checks actually run: `node --check` passed for all 6 changed backend `.js` files; `node --test backend/tests/platform-release-manager.test.js` passed 4/4; workflow parsed with PyYAML BaseLoader, `workflow_dispatch` contains only the `release_id` choice and no `requested_by`, repository_dispatch event type is correct, and every embedded Bash step passed `bash -n`. Full backend/PostGIS suite, full web/Vitest suite, production build, hosted updater preflight, post-publication EMS CI and real browser deployment test remain unrun. Exact live `main` HEAD and the EMS-0010 apply receipt were not independently retrieved; Protocol-v3 per-file hashes and the exact revision-10 HANDOFF base are the write guards. `requires_database: false`. The owner reports the EMS-0011 Release Manager workflow form is now in use. The exact protected-workflow commit and current file hash remain unverified in this task. |
| 2026-12-07 | **EMS-0009 R6 Phase 2 dispatch care-level validation applied [owner report]** | Owner explicitly reports the EMS-0009 dispatch capability package was successfully applied approximately two hours before the Release Manager numbering correction. Package filename `EMS-0009-dispatch-capability-validation.zip`, SHA-256 `737474264eac1343cd2ce645ad088d5cea6f249522a53e87a0d51cc0c3cc48ad`; sequence 8→9 and HANDOFF revision 8→9. Exact GitHub apply commit, updater run ID, permanent receipt, candidate test totals and post-publication EMS CI run were not independently retrievable from the public GitHub pages during EMS-0010 preparation; treat those details as unverified until the receipt is inspected.

COMMON BASE VERSION (for comparison)
| 2026-12-07 | **EMS-0011 Release Manager Actions form and identity attribution prepared** (source provenance `94107c0d787e803c755e973f4c585935083017c2`; sequence 10→11; HANDOFF 10→11; no DDL) | Corrects the protected `.github/workflows/deploy-release.yml` manual form: `release_id` is now a GitHub Actions `choice` dropdown (`latest-published`, `EMS-0010`, `EMS-0011`); `requested_by` is removed from `workflow_dispatch`. Manual runs record the actual GitHub actor (`github.actor` / `github.actor_id`) automatically. Requests from EMS Platform Administration use `repository_dispatch` event `ems-release-deploy`, with the authenticated `req.platformAdmin.id` carried in `client_payload`; the user never chooses or types an administrator identity. `backend/platform_release_manager.js` now requests an installation token with repository Contents: write and calls the repository dispatch API. The existing GitHub App should add Contents: write, keep its existing Actions: write permission only during the transition, then remove Actions: write after EMS-0011 is live. Existing App ID, installation ID, private key, Vercel variables, Vercel project and Vercel Actions secrets are unchanged. Local checks actually run: `node --check` passed for all 6 changed backend `.js` files; `node --test backend/tests/platform-release-manager.test.js` passed 4/4; workflow parsed with PyYAML BaseLoader, `workflow_dispatch` contains only the `release_id` choice and no `requested_by`, repository_dispatch event type is correct, and every embedded Bash step passed `bash -n`. Full backend/PostGIS suite, full web/Vitest suite, production build, hosted updater preflight, post-publication EMS CI and real browser deployment test remain unrun. Exact live `main` HEAD and the EMS-0010 apply receipt were not independently retrieved; Protocol-v3 per-file hashes and the exact revision-10 HANDOFF base are the write guards. `requires_database: false`. The companion workflow must replace `.github/workflows/deploy-release.yml` separately before the EMS-0011 package upload. || 2026-12-07 | **EMS-0009 R6 Phase 2 dispatch care-level validation applied [owner report]** | Owner explicitly reports the EMS-0009 dispatch capability package was successfully applied approximately two hours before the Release Manager numbering correction. Package filename `EMS-0009-dispatch-capability-validation.zip`, SHA-256 `737474264eac1343cd2ce645ad088d5cea6f249522a53e87a0d51cc0c3cc48ad`; sequence 8→9 and HANDOFF revision 8→9. Exact GitHub apply commit, updater run ID, permanent receipt, candidate test totals and post-publication EMS CI run were not independently retrievable from the public GitHub pages during EMS-0010 preparation; treat those details as unverified until the receipt is inspected.
</pre>
</details>
| 2026-12-07 | **EMS-0010 Release Manager candidate — first hosted preflight failed; corrected replacement prepared** (source provenance `94107c0d787e803c755e973f4c585935083017c2`; sequence 9→10; HANDOFF 9→10; no DDL) | The owner-provided first candidate log shows the disposable-PostGIS backend suite ran 98 tests: 97 passed and one failed at `backend/tests/api-client.test.js:117` because expected `releaseSequence` was 9 while `/api/version` correctly returned 10. The replacement changes that single expected value to 10. The log also contains a `permission denied for table audit_log` server trace from an expected negative-permission test which itself passed; it is not the failure. The Node.js 20 upload-artifact deprecation notice is a non-blocking warning. The updater retained `uploads/EMS-0010-release-manager.zip` after the failed preflight; no production migration or source publication occurred. The owner reports the protected workflow, GitHub App and all three `EMS_RELEASE_GITHUB_APP_*` Vercel Production variables are already installed; the setup guide does not ask to recreate them. Verify/add GitHub Actions repository secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`. Existing target SHA-256 values and EMS-0009 HANDOFF base remain unchanged. Last current `main` SHA and EMS-0009 apply receipt remain unverified due cached public GitHub views. The corrected replacement still requires a fresh hosted backend/PostGIS, web test/build, publication and post-publication CI pass before it can be called applied.
</pre>
</details>
| 2026-12-06 | **EMS-0006 R7/R8 CI + Audit Trail privacy correction prepared** (provenance HEAD `75d3318bb58a88c11a6b9d744eb779474c9eae0d`; sequence 5→6; HANDOFF 5→6; no DDL) | Corrects the Reports render test at `web/src/__tests__/render.test.jsx` to assert exactly two visible `Critical` matches (priority cell + badge), resolving EMS CI #35's duplicate-text query error without changing Reports UI. Removes rendering of arbitrary `detail.reason` from `web/src/consoles/audit_console.jsx` and adds a synthetic regression test in `web/src/__tests__/audit_console.test.jsx`. Updates `.ems-project.json` via `merge_current`, the root HANDOFF and `releases/EMS-0006/` release/verification records. Source target SHA-256 preconditions were derived from the exact EMS-0003/0004 chain; EMS-0005 did not change these application targets. `requires_database: false`; no backend, DDL, health marker, permissions or account reset changes. Local Vitest, full backend/PostGIS suite, production build, live Actions and browser QA are not run in this environment; hosted CI after publication is the acceptance gate.
| 2026-12-06 | **EMS-0005 applied [GitHub]** — `75d3318bb58a88c11a6b9d744eb779474c9eae0d` (parent `4324c06e0e89f42a43f1bdff1ff600abf2117caa`) | `.ems-project.json` records EMS-0005 / sequence 5 / HANDOFF revision 5 as applied, `requires_database: false`, `database_upgrade: not_required`, Protocol-v2 registry merge. The commit contains release-history/inbox housekeeping and documentation/registry only; no application runtime source or DDL changed. EMS CI #35 on this HEAD: backend/PostGIS passed; web tests failed at `render.test.jsx:777` because `findByText("Critical")` matched two intended elements; production build was not reached. This is the evidence addressed by EMS-0006.
| 2026-12-06 | **Protocol-v3 security/reliability pass [prepared]** | Added `persist-credentials: false` to updater and CI checkouts so npm scripts/tests/build do not inherit a GitHub token from the checkout. The write token is scoped to the final publication step only. Added two remote-main HEAD guards: after all candidate tests/build and before production migration, and again immediately before source push. These checks reduce accidental database-ahead-of-code and non-fast-forward publication risks; a very small race remains during the production migration window, so database changes must still be additive/backward-compatible. Static workflow syntax and synthetic validator checks are required before installation; no live GitHub run has tested these guards yet. |
| 2026-12-07 | **EMS-0008 customer/platform version visibility, HANDOFF cleanup and canonical release receipts prepared** (provenance `896881b772f8741213a429c883fb524bf7194e9a`; no DDL; sequence 7→8; HANDOFF 7→8) | Adds public non-sensitive `GET /api/version` backed by `backend/backend_version.js`, with application release `EMS-0008`, release sequence 8, backend build marker 18, deployment channel and optional Vercel source commit. Adds a universal **About EMS** dialog to the shared signed-in navigation for company and platform users and a dedicated version panel in Platform administration; every company sharing the deployment sees the same release. Adds a backend HTTP integration test plus frontend tests for the customer dialog, platform panel, non-cache behavior and error state. Rebuilds the root HANDOFF from a clean, conflict-free base and rewrites §4 into a sequential Protocol-v3 runbook. The exact prior live HANDOFF is preserved by the one-time updater at `releases/EMS-0008/HANDOFF-BEFORE-CLEANUP.md`. The separately installed updater companion accepts this one constrained `clean-replace-with-backup` transition, migrates any real legacy receipt JSON files from `uploads/processed/` to matching `releases/EMS-####/deployment-receipt.json` paths without changing their bytes, removes the legacy folder when empty, and creates the EMS-0008 deployment receipt under `releases/EMS-0008/`. The separately installed CI companion checks this canonical receipt path. `uploads/` remains only the temporary incoming ZIP inbox. Manifest declares `requires_database: false`; no SQL/DDL, tenant/dispatch permissions, account resets, audit access rules or health-marker changes. Static source/YAML/shell checks and synthetic migration/backup tests are recorded in the release audit; full hosted CI and browser acceptance remain pending until the owner installs both workflow companions and uploads the release. |
| 2026-12-07 | **EMS-0007 R7 timeline-test ordering and Protocol-v3 CI receipt-gate correction prepared** (source provenance `e54845cafb10c647287bf8a398b4d142256401da`; no DDL; sequence 6→7; HANDOFF revision 6→7) | Moves the Reports render test’s `Medic 8` assertion until after the test opens **View timeline** and waits for **Call timeline**; no Reports UI component change. Adds a receipt-gated EMS CI workflow companion as a separate protected workflow replacement: after successful `Update and set up`, post-publication CI jobs run only when a new `releases/EMS-####/deployment-receipt.json` receipt exists after the updater event SHA, preventing deletion-only/no-op cleanup from triggering tests. Refreshes `uploads/README.md`, documents Protocol-v3 as installed, retires the legacy intake bridge as a required precondition, records why the wrongly uploaded workflow-kit ZIP failed schema-v3 validation, and updates the verified failure evidence. `.ems-project.json` uses the exact `merge_current` signal; Protocol v3 advances `update_protocol_version` to 3 while preserving runtime registry data. Manifest declares `requires_database: false`; no backend/runtime, SQL/DDL, permissions, account resets or health-marker changes. Changed release payloads: `HANDOFF.md`, `.ems-project.json`, `web/src/__tests__/render.test.jsx`, `uploads/README.md`, `releases/EMS-0007/CHANGELOG.md`, `releases/EMS-0007/RELEASE-AUDIT.md`, `releases/EMS-0007/release-manifest.json`; the CI workflow is installed separately at `.github/workflows/ci.yml` before this archive is uploaded. The legacy `.github/workflows/uploads-intake.yml` must be deleted before upload so it cannot compete with Protocol v3. Local manifest/hash/ZIP validation and YAML/shell checks are performed; full hosted backend/PostGIS tests, full Vitest suite, Vite build, live GitHub Actions and browser QA remain unverified until the candidate executes on GitHub. |
| 2026-12-06 | **EMS-0005 pipeline audit / versioned inbox bootstrap prepared** (source provenance `a960272ffc316bddb526da90ece57e8db0dd4938`; current live main SHA not independently resolved) | Owner reports R7 failed and R8 unzipped but post-update CI failed. Mechanically inspected EMS-0001/R17-R18 through EMS-0004/R8 manifests and payload/base hashes. R7 source-target base hashes match the EMS-0002 chain; R8 target bases match R7 HANDOFF revision3 and the published post-EMS-0001 appearance stylesheets. R8's required previous sequence3 makes R7 publication strongly consistent with the owner-reported R8 unpack, but exact GitHub commits/run/CI logs are absent. The audit records the failure cause as unknown and flags arbitrary `detail.reason` rendering in the R8 Audit console for privacy review. EMS-0005 is a no-DDL documentation/pipeline bootstrap: updates this HANDOFF, README, DEPLOYMENT and `.gitignore`; creates `uploads/README.md` and `docs/EMS_RELEASE_AUDIT_2026-12-06.md`; advances registry to release5/HANDOFF revision5 via `merge_current`. Prepared CI companion captures backend/web install/test/build logs as 90-day artifacts; Protocol-v3 updater companion uses versioned filenames in `uploads/`, auto-triggers on push, records package/main SHA, preflights all candidate tests/build before production DB/source publish, stores receipts and retains failure packages/logs; deletion-only inbox pushes are ignored as successful no-op events. The updater and CI checkout actions set `persist-credentials: false`; the write token is scoped to the final source-publish step, and the updater checks remote `main` before production database work and again before source publication. Local verification: the exact EMS-0005 bootstrap archive passed the v2.2 validator in a synthetic EMS-0004 Git checkout and staged seven payloads (sequence 4→5, HANDOFF 4→5, no DDL); v3 YAML parsed, 14 updater/7 CI/8 v2.2 shell blocks passed `bash -n`, and 3 v3/2 v2.2 Python heredocs compiled; a synthetic v3 EMS-0006 package passed, a changed README target was rejected before writes, a new inbox ZIP was identified by name/SHA, and a deletion-only event was a successful no-op. `node --check` passed all 41 backend `.js` files; TypeScript parsing passed 19 web JSX/TSX files; PostCSS parsed both theme stylesheets. Full Postgres/PostGIS tests, full Vitest/build, live GitHub Actions, production migration and browser QA are not run here (Node 22.16, no Docker/PostGIS or installed npm dependencies). Live GitHub run, R7/R8 CI root cause and current main SHA remain unverified. Install CI companion, apply EMS-0005 via current schema-v2 updater once, then install Protocol v3; do not proceed to R9 until R7/R8 are green. |
| 2026-12-06 | **EMS-0004 R8 Audit Trail delta prepared** (source provenance base `a960272ffc316bddb526da90ece57e8db0dd4938`; no DDL; follow-on after EMS-0003) | Adds `web/src/consoles/audit_console.jsx` as a compliance/read-only-auditor-only Audit Trail screen, uses the existing `GET /audit` and `GET /audit/verify` endpoints, supports table/action/actor/record filters and cursor paging (100 newest-first), displays chain verification results and uses allowlisted audit detail summaries only. Adds the Audit Trail nav entry in `web/src/App.jsx`; keeps Compliance → Investigations demo-only and labels it as such with an explicit not-live/not-saved warning. Rebases both stylesheet payloads on the exact post-EMS-0001 R17/R18 versions (base SHA-256 `93f88f8590bd…` for `appearance.css` and `40dd4a885db1…` for `appearance_light_fixes.css`), preserving every published Team/OPS/Schedule/map selector and date/time correction. Adds only the missing semantic `--ems-*` tokens needed by R7 Reports and the new Audit Trail; do not replace these files with the pre-EMS-0001 snapshot. Adds `web/src/__tests__/audit_console.test.jsx` for metadata load, filters, cursor paging, chain verification, error behavior, safe details, query-string redaction and URL query construction. Changed repository files: `README.md`, `web/src/App.jsx`, `web/src/consoles/audit_console.jsx` (create), `web/src/consoles/compliance_console.jsx`, `web/src/appearance.css`, `web/src/appearance_light_fixes.css`, `web/src/__tests__/audit_console.test.jsx` (create), `HANDOFF.md`; `.ems-project.json` is a v2.2 `merge_current` signal. Release EMS-0004 / sequence 4 / HANDOFF revision 4 / previous sequence 3 / `requires_database: false`. It must be applied after EMS-0003 advances the registry to sequence 3 / revision 3. Static TypeScript `transpileModule` JSX parser checks passed for App, AuditConsole, ComplianceConsole and the new tests; both CSS files have balanced braces. Vitest, Vite build, live GitHub CI, backend/PostGIS suite and real-browser Light/Dark/phone QA have not run in this environment. No backend route, database schema, RLS, permission or health-marker changes. Decision for this release: retain Investigations only in demo mode; do not portray sample cases as live investigations until a separate case model/workflow/authorization design is approved. |
| 2026-12-05 | **EMS-0003 R7 Reports/timeline delta prepared** (provenance base `a960272ffc316bddb526da90ece57e8db0dd4938`; no DDL) | Replaces `backend/backend_routes_reports.js` response calculations with event-ledger-based dispatch/turnout/travel/response intervals paired to `incident_unit_assignments`; adds reporter-only tenant-scoped `GET /reports/calls/:id/timeline`; returns recent calls from `/reports/response` without patient/contact/address/chart/note fields. Rebuilds `web/src/consoles/reports_console.jsx` around shared `--ems-*` theme tokens and adds recent-call timeline drilldown. Adds integration coverage proving incident events beat deliberately misleading `unit_status_history` timestamps, plus reporter role/tenant/privacy checks; adds render test for the timeline interaction. Bumps health marker 17 → 18. Files: `backend/backend_routes_reports.js`, `backend/server.js`, `backend/tests/auth-admin.test.js`, `web/src/consoles/reports_console.jsx`, `web/src/__tests__/render.test.jsx`, `HANDOFF.md`; `.ems-project.json` is a v2.2 `merge_current` signal. Manifest: EMS-0003 / sequence 3 / HANDOFF revision 3 / `requires_database: false`. Static backend syntax checks and TypeScript JSX parse checks passed. Full PostgreSQL/PostGIS backend tests, Vitest, Vite build, live GitHub CI and real-browser desktop/phone QA have not run in this environment. The Reports timeline intentionally omits patient identifiers, scene/destination addresses, chart data, free-text notes and override reasons. |
| 2026-12-05 | **EMS-0002 backend correction applied [owner report]** | Owner confirmed the EMS-0002 delivery “worked” after the previous 92-test backend CI regression. The correction typed nullable `field_level` parameters explicitly as PostgreSQL `text`, updated R18 staffing test handoff/vehicle assertions and schedule fixtures, and raised health marker 16 → 17. Exact successful update commit, Actions run number and test totals were not provided; do not invent them. The last run with explicit number/SHA retained in the log is EMS CI #12 on `dc74f1b`. |
| 2026-12-05 | **EMS-0002 backend CI correction prepared** (base `a960272ffc316bddb526da90ece57e8db0dd4938`; no DDL) | Fixes PostgreSQL `42P08` in the field-role removal/update path by explicitly typing the nullable parameter as `text` in both references. Corrects R18 test fixtures: moves the explicitly eligible EMT into the Driver seat after demoting the MVO; uses non-overlapping future shifts and deletes both temporary shifts; asserts the non-driving MVO is forbidden from vehicle checks while the eligible EMT Driver succeeds; permits the vehicle swap test to complete before downstream checks. Bumps health marker 16 → 17. Files: `HANDOFF.md`, `.ems-project.json` (runtime merge signal), `backend/backend_routes_admin.js`, `backend/server.js`, `backend/tests/auth-admin.test.js`; archive control members are `.ems-update-manifest.json` and `.ems-handoff-base.md`. Manifest: EMS-0002 / sequence 2 / HANDOFF revision 2 / `requires_database: false`. Local `node --check` passed for all backend `.js` files, including every backend test script; this is syntax validation, not execution of the tests. Protocol v2.2 workflow YAML, all embedded Bash syntax blocks, both embedded Python blocks, and the schema-v2 synthetic `merge_current` test passed. The actual EMS-0002 archive was also applied by the exact v2.2 validator in a synthetic Git checkout with a deliberately overlapping HANDOFF edit: it validated all five repository payload files, retained one collapsible side-by-side conflict block, advanced the project registry to EMS-0002/revision 2, and recorded `requires_database: false`. A separate changed-source negative control rejected before writes. PostgreSQL/PostGIS integration tests and full GitHub CI have not rerun yet. |
| 2026-12-05 | **EMS CI backend failure [owner/GitHub]** — source `a960272ffc316bddb526da90ece57e8db0dd4938` | Owner supplied backend Actions log archive `logs_128458325609.zip`. Backend test job: 92 total, 83 passed, 9 failed. First root exception: PostgreSQL `42P08` at `backend/backend_routes_admin.js` while `$1` was both assigned to `field_level` and tested for `NULL` in a `CASE`. Other failures included the driver handoff/check test and future-shift fixture; chart, report, and vehicle-in-use failures were downstream cascades. The log's `workflow_run` event condition shows the preceding Update and set up workflow concluded successfully; this CI run therefore verifies that EMS-0001 source was published after its database step. Do not treat this backend CI as green. |
| 2026-12-05 | **Update protocol v2.2 registry-merge companion prepared** | Extends the installed v2.1 workflow with `project_registry.mode=merge_current`. The updater preserves the current checked-out `.ems-project.json`, validates the current release/HANDOFF marker pair, advances only release sequence/ID and HANDOFF revision, and then records the precise `main` SHA/timestamps. The project registry is runtime-generated metadata, so it is no longer required to match an unknowable timestamp-sensitive prepared hash; all application source targets still require exact base SHA-256 matches. YAML parse, all Bash syntax blocks, both embedded Python blocks, synthetic registry merge and negative source-hash protection passed. One-time workflow replacement is needed before the EMS-0002 archive. Live GitHub Actions verification remains pending. |
| 2026-12-05 | **Update protocol v2 / project identity bootstrap prepared** | Replaces blanket stale-HANDOFF path rejection with a safe Git three-way merge (base/current/incoming), adds stable project identity `n0nam3-bot/EMS`, monotonic EMS release IDs/sequences, HANDOFF revisions, exact payload SHA-256 and base-file SHA-256 checks, and a persistent `.ems-project.json` registry. The first tracked source release is `EMS-0001` / sequence 1 / HANDOFF revision 1; subsequent releases must be EMS-0002, EMS-0003, ... and increment HANDOFF revision. The replacement workflow is a separate companion because `.github/workflows/*` is intentionally protected from routine ZIP updates. The combined R17/R18 archive is prepared as the bootstrap release and still requires a database upgrade. This pipeline update is prepared, not installed/applied; install the companion workflow before uploading/running the v2 archive. Five synthetic local-Git validator scenarios passed: disjoint HANDOFF merge with unrelated HEAD, separately pre-published target-HANDOFF bootstrap recovery, overlapping HANDOFF conflict rejection without partial writes, changed source-target SHA rejection without partial writes, and release replay rejection. YAML parsing, all workflow Bash blocks (`bash -n`), embedded Python compilation and exact embedded/standalone validator equivalence passed. Live GitHub Actions execution and PostGIS CI remain pending. |
| 2026-12-04 | **Update protocol v2 / EMS-0001 bootstrap prepared; companion workflow required** | Replaces the schema-v1 blanket HANDOFF stale check with a base/current/incoming Git three-way merge; adds stable project identity `n0nam3-bot/EMS`, monotonic EMS release IDs/sequences, HANDOFF revisions, exact payload/base SHA-256 checks and persistent `.ems-project.json`. The first tracked source release is `EMS-0001` / sequence 1 / HANDOFF revision 1; later releases increment both counters. The v2 updater resolves full current `main` HEAD at execution time, logs it even if later validation fails, and treats the base SHA as provenance rather than requiring ancestry. The companion is separate because `.github/workflows/*` is protected from routine ZIP updates. Five synthetic validator scenarios passed: disjoint HANDOFF merge with unrelated HEAD, separately pre-published target-HANDOFF bootstrap recovery, genuine conflict rejection without partial writes, changed-source rejection without partial writes, and release replay rejection. YAML parsing, Bash syntax, embedded Python compilation and exact embedded/standalone validator equivalence passed. Live GitHub Actions, PostGIS migration and post-update CI remain pending. The combined R17/R18 archive is the bootstrap release and requires database setup. |
| 2026-12-04 | **Update and set up #32 rejected the prepared archive [owner/GitHub]** | The schema-v1 updater stopped at `Stale-file protection: HANDOFF.md changed after base commit 50fec357`. The log shows rejection during validation before staging any files or entering the database step; no source files were written and no database migration ran. This is the failure that motivated the permanent versioned identity and HANDOFF three-way merge protocol below. |
| 2026-12-04 | **Combined R17 + R18 source delta prepared** (base `50fec357067d6039f3c67beef1a54782f7abdbcf`; schema upgrade required) | Replaces the earlier partial CSS-only R17 attempt with one combined source delta. Files updated: `HANDOFF.md`, `backend/backend_routes_admin.js`, `backend/backend_routes_schedule.js`, `backend/backend_routes_units.js`, `backend/scripts/upgrade.js`, `backend/server.js`, `backend/tests/auth-admin.test.js`, `backend/tests/manning.test.js`, `web/src/__tests__/render.test.jsx`, `web/src/appearance.css`, `web/src/appearance_light_fixes.css`, `web/src/consoles/dispatch_console.jsx`, `web/src/consoles/ops_console.jsx`, `web/src/consoles/schedule_console.jsx`, and `web/src/consoles/team_console.jsx` (16 repository paths including the root HANDOFF and `.ems-project.json` (the manifest and embedded base HANDOFF are archive-only control members)). R17: Team/OPS/Schedule use shared semantic theme tokens; selection, control, date/time and map-key contrast are improved; white unsaved-call legend marker has a visible border/fill. R18: Team no longer edits unit/seat; personnel summary returns current unit, Driver/Non-driver role and physical fleet vehicle number; per-person `can_drive` defaults false on new staff; the Team checkbox reflects the saved state only after the API accepts it; eligible EMT/AEMT/paramedics can drive; shared placement, direct seat change, schedule create/edit/apply reject ineligible drivers; row locks serialize assignment/eligibility changes; MVO no longer automatically becomes Driver. `UPGRADE_SQL` adds `crew_members.can_drive BOOLEAN NOT NULL DEFAULT FALSE`; first run preserves legacy MVOs and every active/future scheduled Driver, other staff default No, later reruns preserve administrator choices. Removing field role frees current OPS assignment and clears `can_drive`; scheduled Driver duty must be changed first. Existing `crew_members` RLS and runtime table grants apply; no new table/policy was added. Health build marker 15 → 16. Manifest declares `requires_database: true`; enable database setup and keep account reset options OFF. Static verification: `node --check` passed for every backend `.js`; TypeScript `transpileModule` parser checks passed for Team/OPS/Schedule/Dispatch JSX and render tests; tinycss2 parsed both appearance stylesheets with no errors. Functional limits: local Node is v22.16/npm10.9, not CI Node26; backend dependencies and PostgreSQL16/PostGIS/Docker are absent; `web npm test` cannot start because `vitest` is not installed (`sh: vitest: not found`); offline install previously failed `ENOTCACHED` for `yargs-parser@18.1.3`. Therefore full Postgres/backend integration tests, web/Vitest tests, Vite production build, schema upgrade against disposable PostGIS, RLS/restricted-role validation, live GitHub Actions/CI and real desktop/phone QA are **not run**. The protocol-v2 updater does not require `50fec357...` to be an ancestor of current `main`; it records that SHA as source provenance, validates each changed source target against its exact base SHA-256, and three-way merges HANDOFF from the embedded base. Prepared, not yet applied/deployed or CI-accepted. |
| 2026-12-04 | **Handoff reproducibility/repository-retrieval update prepared** (source snapshot `50fec357067d6039f3c67beef1a54782f7abdbcf`) | Owner supplied the current `EMS-main.zip` once so the complete 97-file/109-entry source snapshot could be inspected. The archive comment supplies the full source marker; archive SHA-256 `44de4366b3104db58db6a3efb767b976b2e7a785bd87d3c4448f1b5991958c9b`; no `.git` metadata. Updated this handoff with public-source retrieval fallback ladder (clone → API/codeload at full SHA → raw files/commit diff), explicit no-repeat-owner-ZIP rule, mandatory documentation checklist, exact Node 26 + PostGIS 16-3.4 CI-equivalent commands, destructive-test warnings, migration/upgrade verification, file-level Team/OPS/backend map, and R17/R18 acceptance matrix. Snapshot source includes the R17 CSS import and stylesheet; R17 remains open because the owner reports incomplete Light mode. R18 remains unimplemented. Verification in this assistant environment: backend JavaScript `node --check` passed for all backend `.js` files. Full npm install/web tests/build were not completed: environment Node `v22.16.0` / npm `10.9.2`, web `npm ci` timed out with dependency engine warnings, and Docker/psql/pg_isready are unavailable; no backend PostGIS tests, web tests, production build or live branch/API check are claimed. Last CI evidence remains EMS CI #12 on `dc74f1b`, not this `50fec357` snapshot. |
| 2026-12-04 | **Earlier partial R17 CSS-only package — superseded** (base `dc74f1b60f938eb10756f62cf91b4b588fbff18c`) | This earlier package added broad Light-only CSS overrides for inline-hex surfaces, inputs/date/time controls, selected states and map/Leaflet panels. The owner correctly reported that it did not correct the entire issue set and it did not include Field Personnel/driver-eligibility behavior. Do not re-upload or treat it as the completed release. It is superseded by the combined R17/R18 package at the top of this status log. The current delta modifies the actual component theme tokens and the staffing UI/backend/data model together. |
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
<summary>Concurrent HANDOFF edits retained — EMS-0014 (overlap 2)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
&lt;details&gt;
&lt;summary&gt;Concurrent HANDOFF edits retained — EMS-0013 (overlap 2)&lt;/summary&gt;

&lt;pre&gt;
CURRENT MAIN VERSION (preserved)
&amp;lt;details&amp;gt;
&amp;lt;summary&amp;gt;Concurrent HANDOFF edits retained — EMS-0012 (overlap 2)&amp;lt;/summary&amp;gt;

&amp;lt;pre&amp;gt;
CURRENT MAIN VERSION (preserved)
&amp;amp;lt;details&amp;amp;gt;
&amp;amp;lt;summary&amp;amp;gt;Concurrent HANDOFF edits retained — EMS-0011 (overlap 2)&amp;amp;lt;/summary&amp;amp;gt;

&amp;amp;lt;pre&amp;amp;gt;
CURRENT MAIN VERSION (preserved)
&amp;amp;amp;lt;details&amp;amp;amp;gt;
&amp;amp;amp;lt;summary&amp;amp;amp;gt;Concurrent HANDOFF edits retained — EMS-0010 (overlap 2)&amp;amp;amp;lt;/summary&amp;amp;amp;gt;

&amp;amp;amp;lt;pre&amp;amp;amp;gt;
CURRENT MAIN VERSION (preserved)
&amp;amp;amp;amp;lt;!-- EMS-HANDOFF-RECONCILIATION:START --&amp;amp;amp;amp;gt;
### HANDOFF merge reconciliation (automatically maintained)

Release **EMS-0009** merged cleanly with the current `main` handoff. The updater strips and regenerates the machine metadata marker separately from human text.
&amp;amp;amp;amp;lt;!-- EMS-HANDOFF-RECONCILIATION:END --&amp;amp;amp;amp;gt;

&amp;amp;amp;lt;!-- EMS-HANDOFF-RECONCILIATION:START --&amp;amp;amp;gt;
### HANDOFF merge reconciliation (automatically maintained)

The updater preserved 2 overlapping edit block(s) for **EMS-0010**. Each collapsible block retains the current `main` wording, the incoming release wording, and the common base where available. Nothing was silently discarded. Review these blocks when next editing the affected section; do not remove either version without reconciling it.
&amp;amp;amp;lt;!-- EMS-HANDOFF-RECONCILIATION:END --&amp;amp;amp;gt;

&amp;amp;lt;!-- EMS-HANDOFF-RECONCILIATION:START --&amp;amp;gt;
### HANDOFF merge reconciliation (automatically maintained)

The updater preserved 2 overlapping edit block(s) for **EMS-0011**. Each collapsible block retains the current `main` wording, the incoming release wording, and the common base where available. Nothing was silently discarded. Review these blocks when next editing the affected section; do not remove either version without reconciling it.
&amp;amp;lt;!-- EMS-HANDOFF-RECONCILIATION:END --&amp;amp;gt;

&amp;lt;!-- EMS-HANDOFF-RECONCILIATION:START --&amp;gt;
### HANDOFF merge reconciliation (automatically maintained)

The updater preserved 2 overlapping edit block(s) for **EMS-0012**. Each collapsible block retains the current `main` wording, the incoming release wording, and the common base where available. Nothing was silently discarded. Review these blocks when next editing the affected section; do not remove either version without reconciling it.
&amp;lt;!-- EMS-HANDOFF-RECONCILIATION:END --&amp;gt;

&lt;!-- EMS-HANDOFF-RECONCILIATION:START --&gt;
### HANDOFF merge reconciliation (automatically maintained)

The updater preserved 2 overlapping edit block(s) for **EMS-0013**. Each collapsible block retains the current `main` wording, the incoming release wording, and the common base where available. Nothing was silently discarded. Review these blocks when next editing the affected section; do not remove either version without reconciling it.
&lt;!-- EMS-HANDOFF-RECONCILIATION:END --&gt;

<!-- EMS-HANDOFF-RECONCILIATION:START -->
### HANDOFF merge reconciliation (automatically maintained)

The updater preserved 2 overlapping edit block(s) for **EMS-0014**. Each collapsible block retains the current `main` wording, the incoming release wording, and the common base where available. Nothing was silently discarded. Review these blocks when next editing the affected section; do not remove either version without reconciling it.
<!-- EMS-HANDOFF-RECONCILIATION:END -->

**End of handoff.** Always read this file completely and `.ems-project.json` at the repository root. Resolve the live GitHub `main` HEAD before each task; Protocol v3 resolves the checked-out SHA at run time and verifies exact source-target hashes. The canonical project is `n0nam3-bot/EMS`; version identity is `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. The current published release is **EMS-0008** / sequence 8 / HANDOFF revision 8. The next prepared candidate is **EMS-0009-dispatch-capability-validation** / sequence 9 / HANDOFF revision 9, packaged as `EMS-0009-dispatch-capability-validation.zip`. No workflow companion installation is required; Protocol v3 is already installed. Upload exactly one copy of this archive directly into `uploads/` (not the repository root and not a nested folder), then commit that upload to `main`. The push automatically starts validation; do not click Run workflow for a normal release. The package declares `requires_database: false`; no production DDL or account resets are required. The updater must run backend/PostGIS tests, web tests and the production build before publication. On success it writes the receipt under `releases/EMS-0009/` and removes the pending inbox ZIP from the latest repository tree. On failure the ZIP remains in `uploads/` with diagnostics. EMS CI then verifies the published receipt. Customer-facing and platform-facing version displays read the public `/api/version` endpoint; all tenants on this shared deployment see the same application release. Backend health marker 18 is separate from the EMS release identifier. Preserve deferred permissions and the development/demo-data restriction; do not use real patient/staff information. |

INCOMING RELEASE VERSION EMS-0010 (preserved)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; Protocol v3 resolves the checked-out SHA at run time and verifies exact source-target hashes. The canonical project is `n0nam3-bot/EMS`; version identity is `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. EMS-0009 Dispatch care-level validation is **owner-reported applied**; the exact apply commit/receipt/hosted test IDs remain unverified in this record. The current corrected candidate is **EMS-0010** / sequence 10 / HANDOFF revision 10. The first uploaded candidate failed 1 of 98 backend integration tests because one assertion expected sequence 9 instead of 10; the corrected replacement updates that assertion. The failed ZIP remains pending in `uploads/` until replaced. No source publication or production migration occurred in that failed run. Its manifest&amp;amp;amp;amp;#x27;s `base_commit` `94107c0d787e803c755e973f4c585935083017c2` is the last independently verified pre-EMS-0009 provenance, not a claim about current `main`; exact existing-file target hashes and the revision-9 HANDOFF base are the actual write guards. Protocol-v3 updater/CI companions are already installed. The owner reports `.github/workflows/deploy-release.yml`, the scoped GitHub App and Vercel Production variables `EMS_RELEASE_GITHUB_APP_ID`, `EMS_RELEASE_GITHUB_APP_INSTALLATION_ID`, `EMS_RELEASE_GITHUB_APP_PRIVATE_KEY` are already configured; do not reinstall or create duplicates. Verify/add GitHub Actions repository secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` as explained in `releases/EMS-0010/RELEASE-MANAGER-SETUP.md`. The failed `uploads/EMS-0010-release-manager.zip` candidate remains pending until replaced. Delete only that pending file and commit the deletion (a deletion-only inbox push is an intentional no-op); then upload the corrected schema-v3 archive using the same path `uploads/EMS-0010-release-manager.zip` and commit to `main`. The replacement retains release ID EMS-0010 / sequence 10 and fixes the stale sequence assertion; do not rename it or advance to EMS-0011. Do not unzip it or click Run workflow for a normal update. The package declares `requires_database: false`; no DDL or account resets are required. The updater must run candidate backend/PostGIS tests, web tests and production build; EMS CI must pass after a permanent receipt is created under `releases/EMS-0010/`. Keep Vercel Git production builds enabled for this EMS-0010 bootstrap. After the live `GET /api/version` confirms EMS-0010 / sequence 10 / channel `production`, configure the **existing** Vercel project&amp;amp;amp;amp;#x27;s Ignored Build Step to **Only build preview**. The Release Manager then queues forward-only deployments to the one shared project; all companies continue receiving the same running release. Company-specific updates remain future R19 work and require separately deployed code and routing, never a per-company label. Backend health marker 19 is separate from the EMS application version. Preserve deferred permissions and the development/demo-data restriction; do not use real patient/staff information.

COMMON BASE VERSION (for comparison)
**End of handoff.** Always read this file completely and `.ems-project.json` at the repository root. Resolve the live GitHub `main` HEAD before each task; Protocol v3 resolves the checked-out SHA at run time and verifies exact source-target hashes. The canonical project is `n0nam3-bot/EMS`; version identity is `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. The current published release is **EMS-0008** / sequence 8 / HANDOFF revision 8. The next prepared candidate is **EMS-0009-dispatch-capability-validation** / sequence 9 / HANDOFF revision 9, packaged as `EMS-0009-dispatch-capability-validation.zip`. No workflow companion installation is required; Protocol v3 is already installed. Upload exactly one copy of this archive directly into `uploads/` (not the repository root and not a nested folder), then commit that upload to `main`. The push automatically starts validation; do not click Run workflow for a normal release. The package declares `requires_database: false`; no production DDL or account resets are required. The updater must run backend/PostGIS tests, web tests and the production build before publication. On success it writes the receipt under `releases/EMS-0009/` and removes the pending inbox ZIP from the latest repository tree. On failure the ZIP remains in `uploads/` with diagnostics. EMS CI then verifies the published receipt. Customer-facing and platform-facing version displays read the public `/api/version` endpoint; all tenants on this shared deployment see the same application release. Backend health marker 18 is separate from the EMS release identifier. Preserve deferred permissions and the development/demo-data restriction; do not use real patient/staff information. |
&amp;amp;amp;lt;/pre&amp;amp;amp;gt;
&amp;amp;amp;lt;/details&amp;amp;amp;gt;

INCOMING RELEASE VERSION EMS-0011 (preserved)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; the exact post-EMS-0010 HEAD could not be independently resolved during EMS-0011 preparation, so the Protocol-v3 updater must enforce all precise source-target hashes and the embedded revision-10 HANDOFF base before writes. The canonical project is `n0nam3-bot/EMS`; version identity is `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. EMS-0009 dispatch care-level validation is owner-reported applied. EMS-0010 Release Manager bootstrap is owner-reported visible; its exact apply commit, permanent receipt, live `/api/version` and post-publication CI IDs remain unverified in this record. EMS-0011 is the next candidate / sequence 11 / HANDOFF revision 11. Its application ZIP updates the Release Manager GitHub App transport, backend version/build marker and related tests/docs. The protected `.github/workflows/deploy-release.yml` companion is supplied separately and must replace the existing file through GitHub&amp;amp;amp;#x27;s web editor. The manual workflow form has a single static `release_id` dropdown (`latest-published`, `EMS-0010`, `EMS-0011`) and no `requested_by` input: manual runs are attributed to `github.actor` / `github.actor_id`; EMS Release Manager requests carry the authenticated platform-admin UUID in a `repository_dispatch` client payload. `latest-published` resolves the newest receipt-backed release at runtime; the Platform Administration Release Manager remains the dynamically populated version selector. The existing GitHub App must gain Contents: write and the installation permission update must be approved; retain Actions: write temporarily through the cutover, then remove it after EMS-0011 is live. Existing App ID, installation ID, private key, Vercel Production variables, existing Vercel project and `VERCEL_*` GitHub Actions secrets remain unchanged. No database migration, account reset or dispatch permission change is required. Exact current `main` HEAD remains unverified; the manifest `base_commit` is provenance, while exact per-target hashes and the revision-10 HANDOFF base are the actual write guards. Candidate preflight must run backend/PostGIS, web/Vitest and production build, then publish a permanent receipt and trigger post-publication EMS CI. Keep company-specific deployment support deferred to R19; no per-company version labels. Preserve deferred dispatch permissions and demo-data-only policy; do not use real patient/staff information.

COMMON BASE VERSION (for comparison)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; Protocol v3 resolves the checked-out SHA at run time and verifies exact source-target hashes. The canonical project is `n0nam3-bot/EMS`; version identity is `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. EMS-0009 Dispatch care-level validation is **owner-reported applied**; the exact apply commit/receipt/hosted test IDs remain unverified in this record. The current corrected candidate is **EMS-0010** / sequence 10 / HANDOFF revision 10. The first uploaded candidate failed 1 of 98 backend integration tests because one assertion expected sequence 9 instead of 10; the corrected replacement updates that assertion. The failed ZIP remains pending in `uploads/` until replaced. No source publication or production migration occurred in that failed run. Its manifest&amp;amp;amp;#x27;s `base_commit` `94107c0d787e803c755e973f4c585935083017c2` is the last independently verified pre-EMS-0009 provenance, not a claim about current `main`; exact existing-file target hashes and the revision-9 HANDOFF base are the actual write guards. Protocol-v3 updater/CI companions are already installed. The owner reports `.github/workflows/deploy-release.yml`, the scoped GitHub App and Vercel Production variables `EMS_RELEASE_GITHUB_APP_ID`, `EMS_RELEASE_GITHUB_APP_INSTALLATION_ID`, `EMS_RELEASE_GITHUB_APP_PRIVATE_KEY` are already configured; do not reinstall or create duplicates. Verify/add GitHub Actions repository secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` as explained in `releases/EMS-0010/RELEASE-MANAGER-SETUP.md`. The failed `uploads/EMS-0010-release-manager.zip` candidate remains pending until replaced. Delete only that pending file and commit the deletion (a deletion-only inbox push is an intentional no-op); then upload the corrected schema-v3 archive using the same path `uploads/EMS-0010-release-manager.zip` and commit to `main`. The replacement retains release ID EMS-0010 / sequence 10 and fixes the stale sequence assertion; do not rename it or advance to EMS-0011. Do not unzip it or click Run workflow for a normal update. The package declares `requires_database: false`; no DDL or account resets are required. The updater must run candidate backend/PostGIS tests, web tests and production build; EMS CI must pass after a permanent receipt is created under `releases/EMS-0010/`. Keep Vercel Git production builds enabled for this EMS-0010 bootstrap. After the live `GET /api/version` confirms EMS-0010 / sequence 10 / channel `production`, configure the **existing** Vercel project&amp;amp;amp;#x27;s Ignored Build Step to **Only build preview**. The Release Manager then queues forward-only deployments to the one shared project; all companies continue receiving the same running release. Company-specific updates remain future R19 work and require separately deployed code and routing, never a per-company label. Backend health marker 19 is separate from the EMS application version. Preserve deferred permissions and the development/demo-data restriction; do not use real patient/staff information.
&amp;amp;lt;/pre&amp;amp;gt;
&amp;amp;lt;/details&amp;amp;gt;

INCOMING RELEASE VERSION EMS-0012 (preserved)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; the exact current full SHA remains unverified in this session, so use the source-retrieval ladder in §0.1 and do not rely on cached EMS-0008 views. The canonical project is `n0nam3-bot/EMS`; version identity is `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. The owner reports EMS-0011 is the current production application release; its exact apply commit, permanent receipt, current `/api/version` response and post-publication CI are not independently recorded here. After EMS-0012 source publication, deploy the EMS-0012 receipt through the Release Manager before calling production EMS-0012 current. EMS-0012 records the R9 transport decision and advances the public `/api/version` release metadata to EMS-0012 / sequence 12 (backend build marker remains 20). It does not implement WebSockets or activate Redis: Vercel Functions WebSockets + managed Redis Pub/Sub (initial Upstash REST/SSE POC), metadata-only invalidation hints, REST/PostgreSQL authoritative, polling fallback retained. No Redis provisioning, new Vercel environment variables, DDL, permissions or operational behavior changes are included. R9 Phase A is blocked until the R7 Reports and R8 Audit Trail acceptance requirements in §9.8 are explicitly completed and recorded. The EMS-0012 package uses the EMS-0011 revision-11 HANDOFF bytes and exact base SHA-256; Protocol v3 must reject before writes if the live registry/marker/HANDOFF target does not match sequence 11/revision 11/hash. The `base_commit` field is provenance only and must not be presented as current `main` SHA. Keep company-specific deployment support deferred to R19; preserve deferred dispatch permissions and demo-data-only policy; do not use real patient/staff information.

COMMON BASE VERSION (for comparison)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; the exact post-EMS-0010 HEAD could not be independently resolved during EMS-0011 preparation, so the Protocol-v3 updater must enforce all precise source-target hashes and the embedded revision-10 HANDOFF base before writes. The canonical project is `n0nam3-bot/EMS`; version identity is `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. EMS-0009 dispatch care-level validation is owner-reported applied. EMS-0010 Release Manager bootstrap is owner-reported visible; its exact apply commit, permanent receipt, live `/api/version` and post-publication CI IDs remain unverified in this record. EMS-0011 is the next candidate / sequence 11 / HANDOFF revision 11. Its application ZIP updates the Release Manager GitHub App transport, backend version/build marker and related tests/docs. The protected `.github/workflows/deploy-release.yml` companion is supplied separately and must replace the existing file through GitHub&amp;amp;#x27;s web editor. The manual workflow form has a single static `release_id` dropdown (`latest-published`, `EMS-0010`, `EMS-0011`) and no `requested_by` input: manual runs are attributed to `github.actor` / `github.actor_id`; EMS Release Manager requests carry the authenticated platform-admin UUID in a `repository_dispatch` client payload. `latest-published` resolves the newest receipt-backed release at runtime; the Platform Administration Release Manager remains the dynamically populated version selector. The existing GitHub App must gain Contents: write and the installation permission update must be approved; retain Actions: write temporarily through the cutover, then remove it after EMS-0011 is live. Existing App ID, installation ID, private key, Vercel Production variables, existing Vercel project and `VERCEL_*` GitHub Actions secrets remain unchanged. No database migration, account reset or dispatch permission change is required. Exact current `main` HEAD remains unverified; the manifest `base_commit` is provenance, while exact per-target hashes and the revision-10 HANDOFF base are the actual write guards. Candidate preflight must run backend/PostGIS, web/Vitest and production build, then publish a permanent receipt and trigger post-publication EMS CI. Keep company-specific deployment support deferred to R19; no per-company version labels. Preserve deferred dispatch permissions and demo-data-only policy; do not use real patient/staff information.
&amp;lt;/pre&amp;gt;
&amp;lt;/details&amp;gt;

INCOMING RELEASE VERSION EMS-0013 (preserved)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root. Resolve the live GitHub `main` HEAD at the start of every task using §0.1; never rely on cached content or the ZIP upload commit as the source base. At the EMS-0013 package base, verified `main` was `320b26495e89f708f96d79557205f2b7fdb29d2e`, the applied source package registry was EMS-0012 / sequence 12, the current backend version module reported EMS-0012 / sequence 12 / build 20, and HANDOFF revision 12 had SHA-256 `b5d6e5d003a9b2b9809a812a8bb1075c18e99978d0a28de8fbbd65358fa6dded`. EMS-0013 is a no-DDL structural/version-authority package advancing the source package and application version to EMS-0013 / sequence 13, HANDOFF revision 13, while keeping backend build marker 20. Root `version.json` is the only application-version authority; `backend/backend_version.js` validates it; `.ems-project.json` remains the Protocol-v3 registry and must be merged, not deleted or replaced. The archive must be exactly `EMS-0013-single-live-source-structure.zip` and be uploaded directly to `uploads/`. Do not use root `ems-update.zip`, manual extraction, manual Run workflow for a normal release, or a second runnable application source tree. Keep `releases/` metadata-only and preserve the existing Release Manager, GitHub App integration and protected `deploy-release.yml`; the receipt, backend version and live `/api/version` must agree. The existing Vercel backend service must include files outside its `backend/` root for the static import of root `version.json`; verify that dashboard setting before upload. The EMS-0013 package has no SQL/DDL and does not change permissions, accounts or operational application behavior. Candidate preflight, post-publication CI, Vercel deployment and production `/api/version` remain unverified until the owner uploads the archive and the hosted pipeline completes. Company-specific deployments remain deferred under R19; preserve deferred dispatch permissions and demo-data-only policy. Do not use real patient/staff information.

COMMON BASE VERSION (for comparison)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root when present. Resolve the live GitHub `main` HEAD at the start of every task; the exact current full SHA remains unverified in this session, so use the source-retrieval ladder in §0.1 and do not rely on cached EMS-0008 views. The canonical project is `n0nam3-bot/EMS`; version identity is `EMS-####` in `.ems-project.json`, mirrored by the first-line HANDOFF metadata marker. The owner reports EMS-0011 is the current production application release; its exact apply commit, permanent receipt, current `/api/version` response and post-publication CI are not independently recorded here. After EMS-0012 source publication, deploy the EMS-0012 receipt through the Release Manager before calling production EMS-0012 current. EMS-0012 records the R9 transport decision and advances the public `/api/version` release metadata to EMS-0012 / sequence 12 (backend build marker remains 20). It does not implement WebSockets or activate Redis: Vercel Functions WebSockets + managed Redis Pub/Sub (initial Upstash REST/SSE POC), metadata-only invalidation hints, REST/PostgreSQL authoritative, polling fallback retained. No Redis provisioning, new Vercel environment variables, DDL, permissions or operational behavior changes are included. R9 Phase A is blocked until the R7 Reports and R8 Audit Trail acceptance requirements in §9.8 are explicitly completed and recorded. The EMS-0012 package uses the EMS-0011 revision-11 HANDOFF bytes and exact base SHA-256; Protocol v3 must reject before writes if the live registry/marker/HANDOFF target does not match sequence 11/revision 11/hash. The `base_commit` field is provenance only and must not be presented as current `main` SHA. Keep company-specific deployment support deferred to R19; preserve deferred dispatch permissions and demo-data-only policy; do not use real patient/staff information.
&lt;/pre&gt;
&lt;/details&gt;

INCOMING RELEASE VERSION EMS-0014 (preserved)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root. Resolve the live GitHub `main` HEAD at the start of every task using §0.1; never rely on cached content or the ZIP upload commit as the source base. The EMS-0014 documentation/continuity package was prepared against verified source base `86b168fe1e718892e9c17e1935bb05cc4e416745`, where `.ems-project.json` records EMS-0013 / sequence 13 as applied, root `version.json` reports EMS-0013 / sequence 13 / backend build 20, and HANDOFF marker revision is 13. The EMS-0013 permanent receipt records candidate backend/PostGIS tests, web tests and production build as passed; post-publication EMS CI #72 passed. Production Release Manager deployment, Vercel outside-root source inclusion and live `/api/version` remain unverified. EMS-0014 advances the shared release/version sequence to 14 and HANDOFF revision to 14 so the manifest, root `version.json`, backend endpoint and Protocol-v3 registry continue to agree; backend build marker remains 20 because this is documentation/continuity work, not a runtime health-build change. The EMS-0014 package changes HANDOFF, `version.json`, the web version-display fixture, `docs/roadmap/ROADMAP.md`, `docs/decisions/0001-single-live-source-versioning.md`, `DEPLOYMENT.md` and `docs/operations/UPDATE_PROCESS.md`. It declares `requires_database: false`, contains no SQL/DDL and makes no permission, account, dispatch or clinical workflow changes. The embedded HANDOFF common base is the exact EMS-0013 payload SHA-256 `a82f96791a98f62ae9f2db6f72899ad7c0e689e30534936f2109238e973e0cba`; Protocol v3 three-way merges it against the live HANDOFF and retains current-main overlap blocks. Use the exact archive `EMS-0014-ems-0013-publication-reconciliation.zip` directly under `uploads/`; do not use root `ems-update.zip`, manual extraction, manual Run workflow for a normal release, or a second runnable application source tree. Keep `releases/` metadata-only and preserve the existing Release Manager, GitHub App integration and protected `deploy-release.yml`. After upload, verify the EMS-0014 receipt, candidate preflight, post-publication CI, Release Manager/Vercel deployment and live `/api/version` separately. Company-specific deployments remain deferred under R19; preserve deferred dispatch permissions and demo-data-only policy. Do not use real patient/staff information.

COMMON BASE VERSION (for comparison)
**End of handoff.** Always read this file completely and read `.ems-project.json` at the repository root. Resolve the live GitHub `main` HEAD at the start of every task using §0.1; never rely on cached content or the ZIP upload commit as the source base. At the EMS-0013 package base, verified `main` was `320b26495e89f708f96d79557205f2b7fdb29d2e`, the applied source package registry was EMS-0012 / sequence 12, the current backend version module reported EMS-0012 / sequence 12 / build 20, and HANDOFF revision 12 had SHA-256 `b5d6e5d003a9b2b9809a812a8bb1075c18e99978d0a28de8fbbd65358fa6dded`. EMS-0013 is a no-DDL structural/version-authority package advancing the source package and application version to EMS-0013 / sequence 13, HANDOFF revision 13, while keeping backend build marker 20. Root `version.json` is the only application-version authority; `backend/backend_version.js` validates it; `.ems-project.json` remains the Protocol-v3 registry and must be merged, not deleted or replaced. The archive must be exactly `EMS-0013-single-live-source-structure.zip` and be uploaded directly to `uploads/`. Do not use root `ems-update.zip`, manual extraction, manual Run workflow for a normal release, or a second runnable application source tree. Keep `releases/` metadata-only and preserve the existing Release Manager, GitHub App integration and protected `deploy-release.yml`; the receipt, backend version and live `/api/version` must agree. The existing Vercel backend service must include files outside its `backend/` root for the static import of root `version.json`; verify that dashboard setting before upload. The EMS-0013 package has no SQL/DDL and does not change permissions, accounts or operational application behavior. Candidate preflight, post-publication CI, Vercel deployment and production `/api/version` remain unverified until the owner uploads the archive and the hosted pipeline completes. Company-specific deployments remain deferred under R19; preserve deferred dispatch permissions and demo-data-only policy. Do not use real patient/staff information.
</pre>
</details>
