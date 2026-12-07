# EMS-0009 release audit

## Source baseline and review

- Verified source provenance: `94107c0d787e803c755e973f4c585935083017c2` (`Apply EMS-0008 (validated EMS update)`), parent `77d6d0b3e7c82d8a6487372b7b6277607b62bf1c`.
- Reconstructed the exact EMS-0008 source state from the previously supplied `EMS-main.zip` snapshot and the sequential published release packages. The one-time base archive SHA-256 and embedded commit marker match the source provenance recorded in HANDOFF §0.1. EMS-0005's legacy package was excluded because it was not part of the applied release chain; the exact target-file preconditions in EMS-0006, EMS-0007 and EMS-0008 all validated.
- Confirmed that EMS-0002 through EMS-0008 did not modify `web/src/consoles/dispatch_console.jsx` or `web/src/consoles/call_form.jsx`; their pre-change SHA-256 values are `0ef26cdfa05c34a29068036dc37cf799f342d1dd68813a2b619875c5da8d248e` and `d5b2b4a0e1b6e9dbe62577eb2fff0ab1fee954b8cac3dd068274a5fcbd06dbe8`, respectively. The Dispatch Console hash also matches the EMS-0001 published payload.
- Read the complete EMS-0008 HANDOFF, the `.ems-project.json` payload from the applied EMS-0008 release and the full generated runtime registry from the immutable `94107c0` commit patch, the complete Dispatch Console and Call Form sources, the Web package manifest, and the existing incident API/upgrade implementation relevant to `capability_needed`. The EMS-0009 archive uses the workflow-required `merge_current` signal rather than shipping a stale generated registry snapshot.
- Confirmed the incident API exposes `capability_needed`; the existing database upgrade adds the column with a legacy/default BLS value. This release does not change that schema or migration.

## Source changes

- `web/src/dispatch_capability.js` (new): centralizes the BLS/ALS/CCT allowlist, explicit API-field normalization, user-facing missing-value label and fail-closed recommendation logic. Priority is not consulted.
- `web/src/consoles/dispatch_console.jsx`: removes `inferCapabilityNeeded`; normalizes from `capability_needed`; blocks automatic recommendation display for missing/invalid values; visibly prompts a dispatcher to edit the call; uses the same label in the selected-call dispatch bar. Existing priority urgency, nearest-unit ranking, mismatch advisory and manual assignment controls remain unchanged.
- `web/src/consoles/call_form.jsx`: imports the shared capability validator; displays an accessible care-level correction warning and disables Save changes until an explicit BLS/ALS/CCT value is selected and repeats the validation inside the submit handler so programmatic/Enter-key form submission cannot bypass the rule. New calls retain the existing BLS default.
- `web/src/__tests__/dispatch_capability.test.js` (new): covers canonicalization, invalid/missing API values, explicit capability taking precedence over priority, missing-value recommendation suppression, BLS/ALS/CCT matching, mismatch advisory preservation, availability/crew filtering, and edit-form save gating.
- `.ems-project.json`: Protocol-v3 `merge_current` signal for EMS-0009 / sequence 9 / HANDOFF revision 9.
- `HANDOFF.md`: release metadata, current EMS-0008 published status, R6 Phase 2 decision and evidence, exact test commands, unrun checks, and next step.
- `releases/EMS-0009/CHANGELOG.md`, `RELEASE-AUDIT.md`, and `release-manifest.json` (new): change and verification records.

## Local verification actually run

Environment: Node `v22.16.0`, npm `10.9.2`. `web/node_modules` is absent and external dependency downloads are unavailable in this preparation environment.

- `node --check web/src/dispatch_capability.js` — passed.
- TypeScript `transpileModule` parser checks — passed for `dispatch_console.jsx`, `call_form.jsx`, `dispatch_capability.js` and `dispatch_capability.test.js`.
- Node ESM smoke checks using `node:assert/strict` — **13 assertions passed**. Covered canonical value normalization, rejection of unsupported values, API-field/priority independence, missing-capability label, no recommendation for missing care level, explicit ALS recommendation, and mismatch advisory preservation.
- Replayed the applied EMS-0001, EMS-0002, EMS-0003, EMS-0004, EMS-0006, EMS-0007 and EMS-0008 package payload/base hashes against the stored base source snapshot — passed. The abandoned EMS-0005 candidate was not applied.
- Compared the Dispatch Console change with its exact EMS-0001 published base payload and the Call Form with the original source snapshot; only the targeted care-level inference/recommendation display and explicit edit-form validation changed. Both source target base hashes are pinned in the manifest.
- Protocol-v3 archive payload hashes, target base hashes, expected archive member list and embedded HANDOFF base hash were checked after ZIP creation; the exact verification result is recorded with the delivered package evidence.

## Exact reproducible test commands for candidate CI

Run with Node 26 as configured by the repository workflows:

```bash
cd backend
npm ci --no-audit --no-fund
npm test

cd ../web
npm ci --no-audit --no-fund
npm test -- src/__tests__/dispatch_capability.test.js
npm test
npm run build
```

The installed Protocol-v3 updater runs the complete backend/PostgreSQL 16 + PostGIS suite, complete web/Vitest suite and Vite production build before publishing this no-DDL package. The post-publication EMS CI workflow then verifies the actual release receipt.

## Not run / acceptance still required

- The focused Vitest file, full web/Vitest suite, Vite production build and backend/PostgreSQL 16 + PostGIS suite were **not run locally** because dependencies are not installed and network retrieval is unavailable. The candidate updater must run them; no green result is claimed for EMS-0009.
- No live GitHub Actions run, source publication, Vercel deployment or EMS-0009 release receipt exists yet.
- No real-browser desktop/phone acceptance was run. After publication, verify a call with a missing/unsupported capability shows the alert and no automated recommendation; verify routine+ALS and critical+BLS still use the explicit recorded level; verify exact matches and the existing mismatch advisory; verify manual selection/assignment behavior is unchanged.
- R7 metric-definition/tenant acceptance, R8 role/privacy acceptance, R17 Light-mode acceptance and R18 OPS/personnel/driver acceptance remain open as documented in HANDOFF. Do not use live patient/staff data for testing.

## Database and operational controls

- `requires_database: false`; no DDL, backfill, migration, health marker change or production database operation.
- Keep company-owner setup/reset and platform-administrator setup/reset options OFF.
- No permissions or role matrix changes. The existing deferred dispatch authorization work remains deferred during development.
- The package is prepared only. Upload one ZIP directly under `uploads/` and commit that upload to `main`; do not click Run workflow for a normal release.
