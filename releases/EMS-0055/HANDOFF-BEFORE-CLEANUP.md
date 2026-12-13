<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0054","release_sequence":54,"revision":54} -->
# EMS Handoff — Current Project State

## 0.1 Mandatory source verification
Before every task or release:
1. Resolve the full 40-character `main` SHA. Prefer `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main` or a full Git fetch. If Git transport is unavailable, fetch a cache-busted `https://github.com/n0nam3-bot/EMS/commit/main.patch?cachebust=<unique>` and verify its first `From <SHA>` line, subject, date and parent. Do not infer `main` from a cached branch page or an upload-only commit.
2. Read the complete SHA-pinned `HANDOFF.md`, `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, `docs/architecture/SOURCE_INVENTORY.md`, `version.json`, `.ems-project.json`, the latest deployment receipt, release audit and `.github/workflows/update-and-setup.yml`.
3. Follow the current product roadmap and relevant architecture/test documents. Compare the latest documented release state with immutable Git history and read every commit newer than the last applied release.
4. Reconcile immutable `main`, `version.json`, `.ems-project.json`, deployment receipt, candidate preflight, post-publication CI, Vercel Production and live `/api/version`. These are separate evidence states; never infer one from another.
5. Before deleting, renaming or moving paths, inspect the live Protocol v3 updater and prove the manifest, backups and ZIP membership match its exact requirements.

The public repository is the source of truth. A failed Git clone is not a reason to request a ZIP, local Git, a plugin or repository access from the owner. The owner works through the GitHub web UI on a phone: provide one validated Protocol v3 ZIP for `uploads/`; do not require local Git, extraction or individual-file uploads. Do not commit to the repository on the owner's behalf.

## 0.2 Applied baseline entering EMS-0054
- EMS-0053 is the applied baseline at immutable `main` commit `3a937f0743883792c96eb3b5fe85c9bfa9e1b1b9`, subject `Apply EMS-0053 (validated EMS update)`, dated 2026-12-13 15:47:56 UTC.
- Root `version.json` is EMS-0053, sequence 53, backend build 23. `.ems-project.json` records Protocol v3, HANDOFF revision 53, release state `applied`, and `requires_database: false`.
- The current `main` HEAD at the time of this correction is upload-only commit `278d9a2805337904d8b2f32cadc5333639ff112d`; its parent `007994755f84518a83389d7cfb4ab3b3d9d7659f` also changes only the pending EMS-0054 ZIP. Neither upload commit changed application source; the applied source base remains `3a937f0743883792c96eb3b5fe85c9bfa9e1b1b9`.
- EMS-0053 receipt: `releases/EMS-0053/deployment-receipt.json`; archive `EMS-0053-unified-theme-tokens.zip`, SHA-256 `722c5851c1e8a427bb5227a2bb261632e609416e4e5ba83df80ad364b2339ed5`.
- The receipt records successful hosted backend/PostgreSQL 16 + PostGIS tests, web tests and production build. It does not alone prove the post-publication EMS CI run, Vercel Production alignment or live `/api/version`; these remain separate evidence states unless independently observed.

## 0.3 EMS-0053 — Theme token foundation
- EMS-0053 created `web/src/appearance_tokens.css`, `docs/architecture/DESIGN_SYSTEM.md`, and theme-token regression coverage. It fixed the New Call pin-picker panel and Reports response-time selected-state contrast.
- The owner accepted desktop and phone layout behaviour but correctly observed that the palette was not yet universal. EMS-0053 introduced the token vocabulary but did not migrate legacy palette ownership or common controls across the application.
- The prior token file referenced legacy `--ems-*` variables, while `appearance.css` still defined duplicate palettes and literal-color compatibility overrides. EMS-0054 reverses that dependency: the token file owns the palette and `appearance.css` is reduced to layout/structure that consumes tokens.

## 0.4 EMS-0054 — Universal theme palette ownership
- EMS-0054 is a front-end-only follow-up. It makes `web/src/appearance_tokens.css` the canonical owner of both dark and light palettes; legacy `--ems-*` values are compatibility aliases derived from the canonical `--ems-ui-*` roles.
- Shared primitives cover page/panel/sunken/raised surfaces, text, borders, primary actions, semantic status feedback, native inputs/selects/textareas/options, checkbox/radio/range accents, tables, links, placeholders, disabled states, hover, selected/pressed states, keyboard focus, appearance settings, map labels/legends and calendar context.
- Existing slate utility classes and known legacy inline app-chrome colors resolve through semantic tokens. Map tiles, route/vehicle marker colors and geographic/status encodings are deliberately excluded from generic surface recoloring.
- New components must use `--ems-ui-*`, `.ems-ui-*` classes or the documented `data-ems-*` attributes. Legacy variable names remain supported for old components but are not permitted as palette owners for new code.
- The new `universal_theme_contract.test.js` checks both theme palettes, legacy alias direction, verifies that `appearance.css` has no competing palette literals, and covers common primitives, native controls, selected-state/focus rules and map-marker separation. The existing `appearance_tokens.test.js` continues to cover selected-state text contrast and the New Call/Reports regressions.
- This release changes no backend source, database schema, API, tenant policy, permission, account lifecycle or production data. `requires_database` is `false`; backend build remains 23. The hosted workflow must still run backend/PostGIS tests, all web tests and the production build before publication.

## 0.5 Visual acceptance and next work
- R17 remains open until the owner rechecks all major consoles in Light and Dark modes at desktop and phone widths after EMS-0054 is published. Focus on Dispatch/New Call/map, Reports/date-range controls, Team, Units, Vehicles, Places, OPS, Schedule, PCR and shared dialogs/forms.
- Acceptance should include normal, hover, selected/pressed, disabled, keyboard focus, error, loading and empty states where present. Confirm map geographic/status colors remain meaningful and are not flattened into generic UI colors.
- Once the universal theme is accepted, continue dispatch lifecycle reliability, offline/retry/reconciliation and incident-to-field workflow as separate operational increments.

## 0.6 Clinical, security and operational limits
- EMS remains in development and is not approved for real patient or staff information. Use invented/demo data only. Do not claim live clinical readiness because a migration or CI succeeds.
- EMS-0051's AWS KMS adapter supports static server-side AWS credentials only. Workload identity/federated credentials, escrow, key replacement after provisioning, tested backup/restore and automated disaster recovery remain unimplemented; no real AWS account smoke test is claimed.
- EMS-0048 encrypts only patient demographics and structured assessment/history. Vitals, procedures, medications, disposition and narrative remain separate resources. Signatures/private object storage, certified NEMSIS submission, billing and broader clinical-resource encryption remain separate gates.
- Finalized PCR immutability is non-negotiable. Preserve old keys needed by finalized records, backups, exports, replicas and recovery copies. A live-row reference count alone does not establish retirement safety.

## 0.7 Architecture and release invariants
- PostgreSQL is authoritative for operational and clinical state. Tenant identity comes only from the authenticated session and transaction-local tenant context; every query remains tenant-scoped and every authorization check server-side.
- Preserve MFA, session revocation, role checks, RLS, hash-chained audit integrity, append-only incident history, mutual-aid grants/redaction and finalized-PCR protections. Frontend navigation is not an authorization boundary.
- Never put patient values, real staff details, credentials, KMS material, bearer tokens, database dumps or confidential agency data in Git, ZIPs, tests, logs, screenshots or metadata. Secrets belong only in the approved hosting secret manager.
- Root `version.json` is the sole application-version authority. `.ems-project.json` is the Protocol v3 registry; every release uses `project_registry.mode: merge_current`.
- Normal releases use one schema-v3 archive named `EMS-####-<lowercase-title-slug>.zip`, directly in `uploads/`. Do not include `.github/workflows/`, nested directories, `.sql`, `.pem`, `.key`, `.env` or another ZIP in an ordinary update archive. Do not use the retired root `ems-update.zip` convention.
- Ordinary upload commits trigger validation automatically. Manual dispatch is only for retrying the exact pending `uploads/<filename>.zip` path or an explicitly approved exceptional action. Keep company and platform-admin setup disabled unless a separate account-bootstrap task requires it.
- Candidate preflight, production DDL approval, source publication, post-publication EMS CI, Vercel Production, live `/api/version` and owner/browser acceptance are distinct gates.

## 1. Source navigation and known technical debt
- Canonical design tokens and compatibility bridge: `web/src/appearance_tokens.css`, imported after the structural-only `web/src/appearance.css` from `web/src/main.jsx`.
- Theme rules and semantic roles: `docs/architecture/DESIGN_SYSTEM.md`; permanent engineering constraint: `AGENTS.md` §3.
- Theme regressions: `web/src/__tests__/appearance-theme-contract.test.js`, `web/src/__tests__/appearance_tokens.test.js` and `web/src/__tests__/universal_theme_contract.test.js`.
- `appearance.css` is now structural-only: it owns settings/shell layout, not a palette. All color declarations in it consume canonical `--ems-ui-*` tokens. `appearance_tokens.css` owns the palette and the centralized compatibility bridge.
- `PROJECT_MAP.md`, `project-map.json`, `docs/README.md`, `docs/architecture/SOURCE_INVENTORY.md` and historical generated reference audits have older baselines. Treat them as navigation/history, not proof of a current whole-repository source audit. Refresh source navigation separately; do not delete or move paths based on old snapshots.

## 2. EMS-0054 release package and verification
- Release: `EMS-0054-universal-theme-palette.zip`; schema v3; sequence 54; previous sequence 53; HANDOFF revision 54; `project_registry.mode: merge_current`; `requires_database: false`.
- Source base: `3a937f0743883792c96eb3b5fe85c9bfa9e1b1b9`. `.ems-handoff-base.md` contains the exact current EMS-0053 HANDOFF metadata marker. The updater must preserve the full old HANDOFF at `releases/EMS-0054/HANDOFF-BEFORE-CLEANUP.md` before clean replacement.
- Payload scope: update `web/src/appearance_tokens.css`, structural-only `web/src/appearance.css`, and the existing `web/src/__tests__/appearance-theme-contract.test.js`; create `web/src/__tests__/universal_theme_contract.test.js`; update `docs/architecture/DESIGN_SYSTEM.md`, `AGENTS.md`, `version.json`, `.ems-project.json` and `HANDOFF.md`. No deletions, migrations or workflow changes.
- Local package checks include ZIP integrity, exact root member membership, schema-v3 fields, single-release sequence, manifest-to-payload SHA-256 checks and HANDOFF base-marker hash. Full Vitest, hosted PostgreSQL/PostGIS tests, production build, post-publication CI, Vercel Production and live `/api/version` remain to be verified by their respective gates.
- No production DDL, permission changes, account resets or real-data operations are included.
- Next action: upload the single ZIP directly to `uploads/` on `main`; do not manually dispatch the updater for this ordinary no-DDL release. Review the automatic candidate test/build results and publication before requesting visual acceptance.


### EMS-0054 package validation correction
- The first uploaded EMS-0054 archive was rejected during manifest validation because `files[HANDOFF.md].base_sha256` was omitted. No application payload was published by that attempt.
- The corrected archive includes `files[HANDOFF.md].base_sha256` equal to `handoff.base_sha256` and the SHA-256 of the embedded `.ems-handoff-base.md`.
- This correction changes package metadata and the HANDOFF verification record only; it does not change the release sequence, application version, database scope or theme implementation.


### EMS-0054 hosted appearance-contract correction
- The first hosted EMS-0054 web-test run passed 190 of 194 tests. Four assertions in the existing `appearance-theme-contract.test.js` still inspected palette declarations in `appearance.css` or expected a settings-option selected style there. The suite was not obsolete: it also protects map legend tokens, settings selection and documented contrast pairs.
- Corrected the existing suite to inspect canonical dark/light palette and status values in `appearance_tokens.css`, while retaining its legacy bridge, form, map, Schedule and mobile checks.
- Added `.ems-appearance-option.is-selected` to the shared token-driven selected-state selector so the Settings dialog uses the same selected fill, foreground and border as Reports and tabs.
- This correction preserves the EMS-0054 release ID/sequence, EMS-0053 source base, no-DDL scope and HANDOFF revision 54. It does not weaken or delete the failed assertions. Hosted full-suite/build verification must be rerun before publication.
