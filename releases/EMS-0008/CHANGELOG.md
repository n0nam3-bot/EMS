# EMS-0008 — Company and platform version visibility; release-history consolidation

## Summary

- Adds a public, non-sensitive `GET /api/version` endpoint returning the deployed EMS application release, release sequence, independent backend build marker, deployment channel and optional Vercel source commit.
- Adds an **About EMS** control visible to signed-in company and platform users. The dialog explains that companies sharing one deployment run the same application release.
- Adds the same current-version information to Platform administration.
- Keeps backend health build marker **18** unchanged; it is not the customer-facing EMS release identifier.
- Cleans and reorders HANDOFF §4. The exact pre-cleanup HANDOFF is preserved by the updater at `releases/EMS-0008/HANDOFF-BEFORE-CLEANUP.md` during publication.
- Moves historical and future deployment receipts into each canonical release folder. The updater migrates existing `uploads/processed/*.json` receipts byte-for-byte and writes this release's receipt to `releases/EMS-0008/deployment-receipt.json`.
- Removes the legacy `uploads/processed/` directory as a permanent storage location. `uploads/` remains only the temporary incoming ZIP inbox.

## Safety / scope

- No database schema or migration changes.
- No dispatch, tenant, account, audit, or patient/staff permission changes.
- The version endpoint contains only release/deployment metadata and no tenant or operational data.
- Manifest: `requires_database: false`; company-owner and platform-administrator reset options remain OFF.
