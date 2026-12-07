# EMS-0007 release audit

## Reviewed live state

- Registry before release: EMS-0006 / sequence 6 / HANDOFF revision 6.
- Protocol-v3 updater exists at `.github/workflows/update-and-setup.yml` and is the intended direct `uploads/*.zip` processor.
- The legacy `.github/workflows/uploads-intake.yml` schema-v2 bridge was still present in the reviewed branch and must be removed before this release is uploaded; it otherwise competes for the same push and stages root `ems-update.zip`.
- `uploads/EMS-Protocol-v3-Workflow-Repair-Kit.zip` was an installation kit, not an application release. It had no root `.ems-update-manifest.json` with `schema_version: 3`, so the v3 updater correctly rejected it. Remove it from the inbox before adding EMS-0007.
- The manual Update and set up workflow is not the normal upload path. Ordinary `uploads/EMS-####-slug.zip` commits trigger processing. Manual dispatch is for retry of an exact pending archive or explicit reviewed DDL approval.

## CI root cause

EMS CI #38 was started by a successful updater workflow triggered by a deletion-only cleanup commit. Backend/PostGIS passed. The web job failed in `web/src/__tests__/render.test.jsx` because it asserted `Medic 8` before clicking **View timeline**. The mock supplies `Medic 8` through the timeline endpoint, and the component renders the designation only in the opened timeline. EMS-0007 changes only test ordering. The production build was not reached by that failed run.

EMS CI #39 was skipped after Update and set up #46 rejected the invalid workflow-kit ZIP. This is correct gating; no release was published.

## Pipeline correction

A separate replacement of `.github/workflows/ci.yml` adds a `publication_gate`. For `workflow_run`, it fetches `main`, confirms the updater event head is an ancestor, and requires at least one new `uploads/processed/EMS-####.json` receipt in the subsequent source-publication history. Only then do backend and web CI jobs run. Deletion-only/no-op updater runs produce no receipt and therefore skip post-publication CI. Direct push/PR/manual CI policy remains.

## Unchanged safety settings

- `requires_database: false`.
- No SQL or database migration.
- No dispatch role or permission changes.
- Company-owner and platform-admin setup/reset remain OFF.
- No patient/staff data or secrets in the release.


## EMS-0007 first validation attempt and correction

- The first EMS-0007 archive reached the Protocol-v3 validator. The validator accepted the uploaded path, archive SHA-256, single-pending-package rule, schema 3, project identity, `merge_current` registry mode, release sequence 6→7, HANDOFF revision 6→7, embedded HANDOFF base, registry signal, and the `render.test.jsx` source-target hash.
- It then rejected the package before any source writes because `uploads/README.md` does not exist on current `main`, while the manifest incorrectly declared it as `operation: update` with a base hash. Exact rejection: `Update precondition failed; path is missing or not a regular file: uploads/README.md`.
- This corrected archive changes only that manifest operation to `create`, removes the inapplicable `base_sha256`, and preserves the readme payload. The release remains EMS-0007 / previous sequence 6 / HANDOFF base revision 6. A failed validation does not advance the project registry.
- Before replacing/re-uploading this package, remove the existing failed EMS-0007 ZIP (a deletion-only push is ignored by Protocol v3) and delete the obsolete `.github/workflows/uploads-intake.yml` workflow if it remains present. The installed Protocol-v3 workflow and receipt-gated `ci.yml` are retained.
- The original failed ZIP is retained in Git history; successful processing is expected to remove only the corrected ZIP from the current `uploads/` tree after publication.
