# EMS — AI Engineering Rules
These are permanent working rules. The current project state is in [`HANDOFF.md`](HANDOFF.md); product, architecture, operations and testing details live in the linked documentation. Do not duplicate those manuals here.

## 1. Required start-of-task sequence
1. Resolve and record the full 40-character `main` HEAD SHA. Follow [`HANDOFF.md` §0.1](HANDOFF.md#01-verify-public-source-and-main-head). Do not rely on cached GitHub pages, a ZIP upload commit or remembered SHAs.
2. Read `HANDOFF.md`, this file, [`PROJECT_MAP.md`](PROJECT_MAP.md), [`docs/README.md`](docs/README.md), [`docs/architecture/INVARIANTS.md`](docs/architecture/INVARIANTS.md), and [`docs/architecture/SOURCE_INVENTORY.md`](docs/architecture/SOURCE_INVENTORY.md). The inventory is an entrypoint guide, not proof that every reverse reference has been searched.
3. Read complete current files at the immutable SHA. Never create full-file replacements from search snippets or old chat content.
4. Compare the latest HANDOFF status with the actual Git history, `.ems-project.json`, release receipt, CI and (when relevant) live `/api/version`.
5. Before editing, give the owner a concise state report and proposed file scope. The owner uses GitHub on a phone; keep required owner actions to one ZIP upload wherever the protected workflow permits it.

## 2. Source retrieval and editing
- The public `main` repository is the source of truth.
- A failed Git clone is not a reason to request a repository ZIP, ask the owner to run local Git, or require a plugin. Use the fallback ladder in HANDOFF §0.1.
- Use repository-relative paths from `PROJECT_MAP.md` and `project-map.json`.
- Read complete current files at the immutable SHA. Never create full-file replacements from search snippets or old chat content.
- Preserve unrelated work. Do not delete a file because its name looks odd; trace imports, tests, workflow references and runtime usage first.
- Keep one active application tree. `releases/` is for metadata, receipts and narrowly justified audit backups, not copies of old runnable applications.
- When a source path changes, update both project maps and all imports, tests, scripts, workflow references and documentation links in the same release. Run `node scripts/check-repository-references.mjs` and inspect every reported reference before the rename.

## 3. Product and implementation quality
- Build for real EMS workflows: dispatch, field operations, staffing, scheduling, fleet, clinical documentation, QA/QI, reports, audit, administration and integrations.
- Improve usability and reliability, not feature count alone. Verify desktop, tablet and phone behaviour when the change affects UI.
- Do not imitate competitor marketing claims. Research current public product evidence before making comparisons.
- Prefer clear domain ownership and small cohesive modules over giant files, duplicate helpers or opaque dynamic DOM manipulation.
- Add regression tests for bugs. A green build is not proof of good UX or complete workflow behaviour.
- Do not refactor working application code merely for cosmetic naming. Use the staged roadmap and dependency audit.
- Theme-aware frontend UI must use the semantic color, surface, text, border, action, status, selection and focus tokens in [`docs/architecture/DESIGN_SYSTEM.md`](docs/architecture/DESIGN_SYSTEM.md); do not introduce per-console palettes or one-off theme overrides.
- `web/src/appearance_tokens.css` is the sole owner of dark/light palette values. Legacy `--ems-*` names are compatibility aliases only; new or migrated components must use `--ems-ui-*` tokens or the documented semantic classes/data attributes. Do not add literal palette values, local light-mode overrides or selected-state colors to console/component stylesheets.
- Every selectable tab, toggle, filter and map-style choice must expose its state with `aria-pressed`, `aria-selected`, or an equivalent documented semantic attribute; do not rely on inline fill/text colors alone. Native `<option>` elements must not set their own text color. Outline actions must declare both a semantic surface and a semantic foreground. The central compatibility rules in `appearance_tokens.css` are temporary bridges for existing legacy markup, not a pattern for new components.

## 4. Version and release rules
- Root `version.json` is the sole application-version authority: `version`, matching integer `sequence`, and independent positive `backend_build`.
- `backend/backend_version.js` imports and validates it. `/api/version`, company About EMS and platform version visibility must agree on the one version running from the shared application deployment. There are no per-company application versions.
- The existing Release Manager UI/API and `deploy-release.yml` historical-version selector are abandoned legacy paths. Do not use them to select, pin or deploy a release. Keep them dormant until a separately reviewed removal release; do not treat this documentation update as permission to delete their code or workflow.
- `.ems-project.json` is the Protocol v3 registry, not a second version source. Use manifest `project_registry.mode: merge_current`; never replace its runtime history with a partial snapshot.
- Normal updates use one schema-v3 ZIP named `EMS-####-<lowercase-title-slug>.zip`, uploaded directly to `uploads/`.
- Never ask the owner to extract files, upload inner files individually, use root `ems-update.zip`, or click **Run workflow** for an ordinary release.
- Manual dispatch is only for the exact pending-path retry described by the Protocol v3 updater or explicit approval of a manifest-declared database migration; it is not a version-selection/deployment mechanism.
- Never put `.github/workflows/` in an ordinary release package. Protected workflow changes require a separate, minimal, reviewed companion edit.
- Never copy stale per-file hashes. The installed updater derives ordinary source-file base hashes from the manifest's Git `base_commit`; retain exact HANDOFF base-member/hash metadata.
- Each package must contain an updated HANDOFF and exact archive/manifest/payload evidence. Preserve the `merge_current` registry mode.
- Source publication, candidate preflight, post-publication CI, Vercel deployment, live `/api/version` and owner/browser acceptance are distinct states. Production verification observes whether the existing Vercel production deployment serves current `main`; it does not select a historical release.

## 5. Safety invariants
- PostgreSQL is authoritative for operational and clinical state. Tenant separation relies on restricted runtime roles, RLS and server-side tenant context.
- Never trust a client-supplied tenant/user identifier as authorization context.
- Preserve authentication, MFA, session controls, role checks, audit integrity, immutable incident history and mutual-aid privacy boundaries.
- Do not change dispatch permissions or account lifecycle under unrelated work. The owner deferred permission changes during development.
- Do not put real patient/staff data, credentials, private keys, tokens, production exports or confidential agency data into repository files, packages, screenshots, logs or tests. Use invented data only.
- New tenant-owned tables require RLS, least-privilege grants/revokes, idempotent migration behaviour and restricted-role integration tests.
- Production DDL requires explicit manifest declaration and separate owner approval after candidate tests. Routine releases are no-DDL.
- Real-time messages, if enabled, are metadata-only invalidation hints. Authenticated REST/database reads remain authoritative; preserve polling/reconciliation fallback.
- EMS is not approved for real patient or staff information until all documented readiness gates are completed and explicitly approved.

## 6. Verification and delivery
Run `node scripts/check-project-map.mjs` and `node scripts/check-repository-references.mjs` from the repository root after repository structure or source-path changes. The reference scanner reports unresolved static imports and review candidates; it is not proof that an apparently unreferenced file is safe to delete. See [`docs/architecture/REFERENCE_AUDIT.md`](docs/architecture/REFERENCE_AUDIT.md).

Use [`docs/quality/TESTING_AND_ACCEPTANCE.md`](docs/quality/TESTING_AND_ACCEPTANCE.md) for exact commands and safety limits. Use [`docs/operations/OWNER_GUIDE.md`](docs/operations/OWNER_GUIDE.md) for the phone-friendly upload procedure and [`DEPLOYMENT.md`](DEPLOYMENT.md) for technical hosting/configuration.

Every delivery updates `HANDOFF.md` with the source SHA, files, manifest/hash details, decisions, DDL status, exact commands, observed results, unrun checks, evidence and next step. Never claim a test, publication or deployment that was not observed.
