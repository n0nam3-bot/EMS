# EMS-0008 release audit

## Source changes

- `backend/backend_version.js` (new): single backend version contract for the EMS application release and separate backend build marker.
- `backend/server.js`: public `/version` and `/api/version` route, `no-store` response headers, and Vercel isolation-check bypass for the non-sensitive version endpoint. Existing `/health` response and build marker 18 remain unchanged.
- `backend/tests/api-client.test.js`: unauthenticated HTTP integration test for version metadata, cache headers and absence of tenant/patient fields.
- `web/src/components/ems_version.jsx` (new): customer About EMS dialog and reusable Platform version panel, both reading the public backend endpoint without caching.
- `web/src/App.jsx`: universal About EMS entry for company and platform sessions.
- `web/src/consoles/platform_console.jsx`: platform-wide version panel.
- `web/src/__tests__/ems_version.test.jsx` (new): customer display, platform display, cache request and error-state tests.
- `uploads/README.md`: current Protocol-v3 inbox instructions and canonical release-record location.
- `HANDOFF.md`: release 8 metadata, cleaned §4 runbook, version visibility design and receipt migration contract.

## Protected workflow companions

The updater and CI workflow files are separate protected companions, not included in the routine application ZIP:

- `.github/workflows/update-and-setup.yml`: supports the one-time HANDOFF cleanup backup strategy for EMS-0008, migrates old processed receipts into the matching release folders, and creates the new receipt under `releases/EMS-0008/deployment-receipt.json`.
- `.github/workflows/ci.yml`: post-publication receipt gate looks for `releases/EMS-*/deployment-receipt.json` rather than the retired `uploads/processed/` path.

Both workflow companions must be installed before uploading the EMS-0008 application package. The normal Protocol-v3 preflight continues to run backend/PostGIS tests, web tests and production build before publication.

## Verification boundaries

Completed in the preparation environment:

- `node --check` passed for `backend/backend_version.js`, `backend/server.js` and `backend/tests/api-client.test.js`.
- TypeScript `transpileModule` parsing passed for the changed/new JSX files (`ems_version.jsx`, `App.jsx`, `platform_console.jsx` and `ems_version.test.jsx`).
- PostCSS parsed both existing appearance stylesheets; this release does not modify them.
- Protocol-v3 updater and CI YAML parsed. `bash -n` passed all 15 updater and 8 CI `run` blocks; the updater's three embedded Python blocks compiled.
- Synthetic publication test confirmed byte-for-byte migration of legacy EMS-0006/EMS-0007 receipts, exact HANDOFF backup preservation, new EMS-0008 receipt creation, removal of the now-empty legacy directory, and deletion of the successful pending ZIP from the working tree.

Not run here: full backend/PostgreSQL 16 + PostGIS suite, full Vitest suite, Vite production build, live GitHub Actions candidate preflight, production Vercel publication, or live desktop/mobile browser acceptance. The installed updater must run those candidate tests/build before publication; its subsequent EMS CI run must also pass before EMS-0008 is called CI-verified.
