# EMS-0011 release audit — Release Manager Actions form and identity attribution

## Release identity and source boundary

- Release: `EMS-0011`, sequence 11; previous sequence 10.
- HANDOFF: revision 11; exact embedded base is the EMS-0010 HANDOFF revision 10 file.
- Last independently verified pre-EMS-0009 `main` source provenance: `94107c0d787e803c755e973f4c585935083017c2`. This is not claimed as the current branch HEAD.
- The owner reports EMS-0010 is visible. Its exact apply commit, permanent receipt and post-publication CI run were not independently retrieved in this task.
- The exact base bytes for changed application files come from the locally reconstructed EMS-0010 candidate source set. Protocol v3 must compare these source-target hashes and the HANDOFF base against live `main` and reject before any writes if they differ.
- Manifest: schema v3, `project_registry.mode=merge_current`, `requires_database:false`.

## Problem addressed

The installed protected workflow's `workflow_dispatch` schema exposed two manual string fields, `release_id` and `requested_by`. The release text field forced typing. The requester field allowed manual identity entry, which is inappropriate for audit attribution: a user must not be able to claim another platform administrator's identity.

EMS-0011 changes the manual GitHub Actions form to a single `release_id` choice dropdown. Options are `latest-published`, `EMS-0010` and `EMS-0011`. GitHub choice options are static YAML configuration; `latest-published` resolves the newest receipt-backed release at runtime. The Platform Administration Release Manager remains the fully dynamic catalog selector.

No requester field remains in the manual form. Manual GitHub runs record the GitHub actor and actor ID. Requests created from EMS use the authenticated `req.platformAdmin.id` from server-side middleware and carry it in the `repository_dispatch` `client_payload`.

## Security and permissions

- Backend continues to protect release API routes with the existing separate Platform Administration session.
- App private key and installation token remain server-side in existing Vercel Production variables.
- Backend now requests a scoped GitHub App installation token for only the EMS repository with Repository Contents: write. The API creates a `repository_dispatch` event `ems-release-deploy`.
- The existing GitHub App must be updated to grant Contents: write and the installation permission update approved. The old Actions: write permission can be removed after EMS-0011 is live; it is not used by the new API.
- Manual GitHub dispatch uses the human GitHub actor automatically and does not need GitHub App credentials.
- No new Vercel project, GitHub App, private key, Vercel environment variable or Vercel Actions secret is introduced.
- This does not modify the operational dispatch role/permission matrix or company tenant authorization.

## Changed repository files

| Path | Operation | Purpose |
|---|---|---|
| `.ems-project.json` | update | Set EMS-0011 / sequence 11 / HANDOFF revision 11 through `merge_current`. |
| `HANDOFF.md` | update | Record new dropdown/identity behavior, permissions, commands, evidence and unrun checks. |
| `backend/backend_routes_platform.js` | update | Update Release Manager setup guidance reference to EMS-0011; existing session middleware still supplies the platform-admin ID. |
| `backend/backend_version.js` | update | EMS-0011 / sequence 11 / backend build 20. |
| `backend/platform_release_manager.js` | update | Request Contents: write and use `repository_dispatch` with the authenticated platform-admin ID. |
| `backend/server.js` | update | Advance backend health/build marker 19 → 20. |
| `backend/tests/api-client.test.js` | update | Assert EMS-0011 public version, sequence 11 and build 20. |
| `backend/tests/platform-release-manager.test.js` | update | Assert scoped Contents: write token and repository-dispatch payload/identity. |
| `web/src/__tests__/ems_version.test.jsx` | update | Match EMS-0011 / sequence 11 / backend build 20. |
| `releases/EMS-0011/CHANGELOG.md` | create | Release behavior summary. |
| `releases/EMS-0011/HANDOFF-BEFORE-ACTIONS-DROPDOWNS.md` | create | Exact EMS-0010 revision-10 HANDOFF backup. |
| `releases/EMS-0011/RELEASE-AUDIT.md` | create | Decisions, file list, tests and remaining validation. |
| `releases/EMS-0011/RELEASE-MANAGER-SETUP.md` | create | Step-by-step owner setup. |
| `releases/EMS-0011/deploy-release.yml` | create | Exact protected workflow companion reference copy. |
| `releases/EMS-0011/release-manifest.json` | create | Permanent intended-release metadata. |
| `releases/EMS-0011/validate-deploy-workflow.py` | create | Reproducible YAML/input and embedded Bash syntax validator for the protected workflow copy. |

The actual protected `.github/workflows/deploy-release.yml` file is intentionally not included as a root payload target; it is separately supplied and must be replaced via GitHub's web editor.

## Local verification actually run

- `node --check backend/platform_release_manager.js` — passed.
- `node --check backend/backend_version.js` — passed.
- `node --check backend/backend_routes_platform.js` — passed.
- `node --check backend/server.js` — passed.
- `node --check backend/tests/platform-release-manager.test.js` — passed.
- `node --check backend/tests/api-client.test.js` — passed.
- `node --test backend/tests/platform-release-manager.test.js` — **4 tests passed, 0 failed**.
- `python releases/EMS-0011/validate-deploy-workflow.py` — passed; it parsed the protected workflow, asserted `workflow_dispatch` has only a `release_id` choice input/no `requested_by`, confirmed the `repository_dispatch` type is `ems-release-deploy`, and ran `bash -n` for all 9 embedded Bash steps.

## Not run / still required

- Full backend integration suite against PostgreSQL 16 + PostGIS — not run locally; must pass in Protocol-v3 candidate preflight.
- Full web/Vitest suite and Vite production build — not run locally; must pass in Protocol-v3 candidate preflight.
- GitHub Actions candidate preflight, archive application, publication receipt and post-publication EMS CI — pending.
- Manual workflow form/browser test, actual GitHub App permission approval, real repository_dispatch event, Vercel build/deploy and live `/api/version` confirmation — pending owner installation and hosted execution.
- Current live `main` SHA and EMS-0010 apply receipt were not independently retrievable. Manifest `base_commit` is provenance only; Protocol-v3 source-target hashes and the exact HANDOFF revision-10 base are the write guards.

## Reproduction commands

```bash
node --check backend/platform_release_manager.js
node --check backend/backend_version.js
node --check backend/backend_routes_platform.js
node --check backend/server.js
node --check backend/tests/platform-release-manager.test.js
node --check backend/tests/api-client.test.js
node --test backend/tests/platform-release-manager.test.js

# Requires PyYAML and Bash; validator lives in the release folder.
python releases/EMS-0011/validate-deploy-workflow.py

# Hosted-only; run through Protocol v3 on disposable Postgres 16 + PostGIS:
cd backend && npm test
cd web && npm test && npm run build
```

## Next step

First update the existing GitHub App to add Contents: write and approve the installation update. Then replace the installed `.github/workflows/deploy-release.yml` with the separately supplied companion. Upload `EMS-0011-release-manager-action-dropdowns.zip` directly to `uploads/` as the only pending package. Do not click Run workflow for the normal source upload and do not enable database or account-reset options. After the candidate passes backend/PostGIS, web tests and production build, verify the EMS-0011 receipt and post-publication CI. Then use the deployment workflow dropdown to select EMS-0011 (or `latest-published`) if production does not already report EMS-0011. Once EMS-0011 is live, remove the unused Actions: write permission from the existing GitHub App.
