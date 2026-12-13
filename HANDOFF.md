<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0053","release_sequence":53,"revision":53} -->
# EMS Handoff — Current Project State

## 0.1 Mandatory source verification
Before every task or release:
1. Resolve the full 40-character `main` SHA. Prefer `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main` or a full Git fetch. If Git transport is unavailable, fetch a cache-busted `https://github.com/n0nam3-bot/EMS/commit/main.patch?cachebust=<unique>` and verify its first `From <SHA>` line, subject, date and parent. Do not infer `main` from a cached branch page or an upload-only commit.
2. Read the complete SHA-pinned `HANDOFF.md`, `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, `docs/architecture/SOURCE_INVENTORY.md`, `version.json`, `.ems-project.json`, the latest deployment receipt, release audit and `.github/workflows/update-and-setup.yml`.
3. Follow the current product roadmap and relevant architecture/test documents. Compare the latest documented release state with immutable Git history and read every commit newer than the last applied release.
4. Reconcile immutable `main`, `version.json`, `.ems-project.json`, deployment receipt, candidate preflight, post-publication CI, Vercel Production and live `/api/version`. These are separate evidence states; never infer one from another.
5. Before deleting, renaming or moving paths, inspect the live Protocol v3 updater and prove the manifest, backups and ZIP membership match its exact requirements.

The public repository is the source of truth. A failed clone is not a reason to request a ZIP, local Git, a plugin or repository access from the owner. The owner works through the GitHub web UI on a phone: provide one validated Protocol v3 ZIP for `uploads/`; do not require local Git, extraction or individual-file uploads. Do not commit to the repository on the owner's behalf.

## 0.2 Applied baseline entering EMS-0053
- EMS-0052 is the applied baseline. Its immutable apply commit is `3abe15a639301abc9759acaaa6fb780b49dca2ca`, subject `Apply EMS-0052 (validated EMS update)`, dated 2026-12-13 06:01:39 UTC.
- Root `version.json` is EMS-0052, sequence 52, backend build 23. `.ems-project.json` records Protocol v3, HANDOFF revision 52, release state `applied`, preflight `backend_postgis_web_tests_and_build_passed`, and `database_upgrade: completed`.
- EMS-0052 receipt: `releases/EMS-0052/deployment-receipt.json`. Its archive is `EMS-0052-staffing-assignment-audit.zip` with SHA-256 `f7e446b898ecb5118c9735889c85ce3bb2d7001244c321b0b929afdf4f8932ab`.
- The receipt records candidate preflight and the database upgrade. It does not by itself prove post-publication EMS CI, Vercel Production alignment, live `/api/version`, or acceptance of the live hosted application; those remain separate checks unless independently observed.

## 0.3 EMS-0053 — Unified Theme Token System
- This is a front-end-only R17 visual consistency increment based on immutable source commit `3abe15a639301abc9759acaaa6fb780b49dca2ca`. It establishes the semantic theme contract in `web/src/appearance_tokens.css` and documents it in `docs/architecture/DESIGN_SYSTEM.md`.
- The token contract provides shared roles for page and panel surfaces, sunken/raised surfaces, text hierarchy, borders, primary actions, success/danger/warning/info states, hover, selected/pressed controls, focus rings, disabled states and the New Call map picker surface. Light and dark selected-state foreground/background pairs are separately defined and regression-tested for at least 4.5:1 text contrast.
- `web/src/main.jsx` loads the token stylesheet after the legacy appearance compatibility styles so shared semantic states take precedence over older broad color overrides.
- Dispatch > New Call > Map's pin-picker shell uses the legacy inline background `#0F161F`, which was not covered by the prior light-mode bridge. The new stylesheet maps only that exact inline surface (including the browser's `rgb(15, 22, 31)` serialization) to the active theme's panel and border tokens. Map tiles and route/vehicle marker colors are not changed.
- Reports response-time range buttons already expose `aria-pressed`. The older Light-mode compatibility stylesheet forced white text on any button referencing `--ems-accent`, which conflicted with its pale selected background. The shared semantic selected-state rule now supplies the selected background, foreground and border consistently in both themes.
- `AGENTS.md` now requires future theme-aware frontend UI to use `docs/architecture/DESIGN_SYSTEM.md` and the semantic `--ems-ui-*` roles. This makes the color contract part of permanent engineering rules rather than an optional style guide.
- This release changes no backend source, database schema, API, tenant policy, permission, account lifecycle or production data. Manifest `requires_database` is `false`; backend build remains 23. The normal updater still runs its complete backend/PostGIS tests, web tests and production build before publishing the files.
- The migration does not attempt a risky whole-app rewrite of every historic inline color. Existing theme variables remain compatibility inputs; new and migrated UI must use the shared `--ems-ui-*` roles. Future legacy conversions should be narrow, tested and separately scoped.

## 0.4 R17 visual acceptance and next work
- The owner checked desktop and phone widths and reported that the overall layout is working, but identified two concrete Light-mode defects: the Dispatch > New Call > Map pin-picker box retained a dark surface, and the selected Reports response-time range had a pale fill with white text.
- EMS-0053 addresses those two source-confirmed defects and establishes the shared palette contract. After publication, the owner must recheck both controls in Light and Dark modes at desktop and phone widths. Automated contrast tests do not replace that browser acceptance.
- After R17 visual acceptance, continue dispatch lifecycle reliability, offline/retry/reconciliation and the incident-to-field workflow before expanding clinical/billing scope. Keep these operational workflow increments isolated from theme work.

## 0.5 Clinical, security and operational limits
- EMS is a developing operations/clinical platform and is not approved for real patient or staff information. Use invented/demo data only. Do not claim live clinical readiness because a migration or CI succeeds.
- EMS-0051's AWS KMS adapter currently supports static server-side AWS credentials. Workload identity/federated credentials, escrow, KMS key replacement after provisioning, tested backup/restore and automated disaster recovery remain unimplemented; no real AWS account smoke test is claimed.
- EMS-0048 encrypts only patient demographics and structured assessment/history. Existing vitals, procedures, medications, disposition and narrative remain separate resources and are not covered by that foundation. Signatures/private object storage, certified NEMSIS submission, billing and broader clinical-resource encryption remain separate gates.
- Finalized PCR immutability is non-negotiable. Preserve old keys needed by finalized records, backups, exports, replicas and recovery copies. A live-row reference count alone does not establish retirement safety.

## 0.6 Architecture and release invariants
- PostgreSQL is authoritative for operational and clinical state. Tenant identity comes only from the authenticated session and transaction-local tenant context; keep every query tenant-scoped and every authorization check server-side.
- Preserve MFA, session revocation, role checks, RLS, hash-chained audit integrity, append-only incident history, mutual-aid grants/redaction and finalized-PCR protections. Frontend navigation is not an authorization boundary.
- Never put patient values, real staff details, credentials, KMS material, bearer tokens, database dumps or confidential agency data in Git, ZIPs, tests, logs, screenshots or metadata. Secrets belong only in the approved hosting secret manager.
- Root `version.json` is the sole application-version authority. `.ems-project.json` is the Protocol v3 registry; every release uses `project_registry.mode: merge_current`.
- Normal releases use one schema-v3 archive named `EMS-####-<lowercase-title-slug>.zip`, directly in `uploads/`. Do not include `.github/workflows/`, nested directories, `.sql`, `.pem`, `.key`, `.env` or another ZIP in an ordinary update archive. Do not use the retired root `ems-update.zip` convention.
- Ordinary upload commits trigger validation automatically. Manual dispatch is only for retrying the exact pending `uploads/<filename>.zip` path or an explicitly approved exceptional action. Keep company and platform-admin setup disabled unless a separate account-bootstrap task requires it.
- Candidate preflight, production DDL approval, source publication, post-publication EMS CI, Vercel Production, live `/api/version` and owner/browser acceptance are distinct gates.

## 1. Source navigation and known documentation debt
- Theme token contract: `web/src/appearance_tokens.css`; loaded from `web/src/main.jsx` after `appearance.css`, `appearance_light_fixes.css` and `map_legend_theme_fix.css`.
- Theme architecture, canonical roles and component rules: `docs/architecture/DESIGN_SYSTEM.md`.
- Theme regressions and WCAG-style selected-state contrast checks: `web/src/__tests__/appearance_tokens.test.js`.
- Confirmed legacy source surfaces: `web/src/consoles/call_form.jsx` PinPicker wrapper/footer uses `#0F161F`; `web/src/consoles/reports_console.jsx` response-time range controls expose `aria-pressed`.
- `PROJECT_MAP.md`, `project-map.json`, `docs/README.md`, `docs/architecture/SOURCE_INVENTORY.md` and historical generated reference audits have older baselines. Treat them as navigation/history, not proof of a current whole-repository audit. Refresh source navigation in a separately scoped documentation/audit increment; do not delete or move paths based on these snapshots.

## 2. EMS-0053 package and verification record
- Package: `EMS-0053-unified-theme-tokens.zip`, schema v3, release sequence 53, previous sequence 52, HANDOFF revision 53, `project_registry.mode: merge_current`, `requires_database: false`.
- Base source: `3abe15a639301abc9759acaaa6fb780b49dca2ca`. The Protocol v3 archive embeds the exact EMS-0052 HANDOFF metadata marker in `.ems-handoff-base.md`; the updater preserves the complete previous HANDOFF at `releases/EMS-0053/HANDOFF-BEFORE-CLEANUP.md` before the clean replacement.
- Payload scope: `web/src/appearance_tokens.css` (create), `web/src/main.jsx` (update), `web/src/__tests__/appearance_tokens.test.js` (create), `docs/architecture/DESIGN_SYSTEM.md` (create), `AGENTS.md` (update), `version.json` (update), `.ems-project.json` (merge-current signal), and `HANDOFF.md` (update). No deletions, migrations or workflow changes.
- Local package checks are recorded in the delivery message: ZIP integrity/member list, manifest-to-payload SHA-256 values, exact HANDOFF base marker/hash, sequence/revision metadata, and selected foreground/background contrast calculations. The archive SHA-256 is supplied alongside the delivered ZIP and is recorded by the upload workflow summary; it is not embedded inside its own archive because that would create a self-referential hash.
- The first hosted EMS-0053 candidate reached Vitest and reported 15 of 16 test files passed and 176 individual tests passed. The sole failing suite, `web/src/__tests__/appearance_tokens.test.js`, failed during module initialization before its tests ran: `readFileSync(new URL(..., import.meta.url))` received a non-`file:` URL under the hosted Vitest transform and Node raised `ERR_INVALID_URL_SCHEME`. This was a test-fixture path-resolution defect, not a ZIP extraction failure or an application assertion failure.
- The corrected candidate resolves the stylesheet and entrypoint with `resolve(process.cwd(), "src", <filename>)`. The updater runs `npm test` with `working-directory: web`, so the working directory is the web package root. The suite must be rerun by GitHub Actions; do not mark it or the full production build as passed until the retry completes.
- The failed candidate did not publish EMS-0053. Applied version remains EMS-0052 / sequence 52 / backend build 23. Replace the existing `uploads/EMS-0053-unified-theme-tokens.zip` in place; do not leave two ZIPs in `uploads/`, because the updater permits exactly one pending package.
- No production DDL, permission changes, real-data operations or account resets are included.
- Next action: upload the single archive directly to `uploads/` on `main`; inspect automatic candidate preflight and publication; then verify post-publication CI, Vercel Production and `/api/version` separately, followed by the owner's Light/Dark browser acceptance.
