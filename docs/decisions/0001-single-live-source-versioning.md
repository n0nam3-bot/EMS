# Decision 0001 — Single live source and authoritative application version

**Status:** Accepted and source-published in EMS-0013; candidate preflight and post-publication EMS CI #72 passed. The EMS-0013 production deployment and live `/api/version` remain unverified. EMS-0014 is a documentation/continuity release that advances the shared application version to preserve the Protocol-v3 sequence/version invariant; backend build marker 20 remains unchanged.

## Context

EMS is one shared multi-tenant application. Keeping a complete runnable source tree for every historic release would duplicate backend/frontend/database code and create more opportunities for stale paths and mismatched files. The installed Protocol-v3 updater already stages a validated candidate and publishes one live source tree. The source registry, backend version endpoint, UI version labels and deployment receipt must nevertheless agree.

## Decision

1. Keep one active application source tree on `main`; never create `versions/EMS-####/` application copies.
2. Keep `releases/EMS-####/` for metadata and evidence only: changelog, release manifest and generated deployment receipt, plus narrowly justified updater-generated audit/backup files.
3. Use root `version.json` as the sole application-version authority. `version` and `sequence` must agree; `backend_build` is an independent positive technical marker.
4. Have `backend/backend_version.js` import and validate the root JSON. `GET /api/version` supplies the same shared version to company About EMS, platform version visibility and the Release Manager.
5. Keep `.ems-project.json` as the Protocol-v3 package/HANDOFF registry. Update it with `project_registry.mode: merge_current`; never delete it or use it as a second app version source.
6. Enforce agreement between ZIP filename, manifest release ID/sequence, `version.json`, backend response and permanent release receipt.
7. Retain the existing Protocol-v3 validator, exact file/base hashes, path/member checks, candidate backend/PostGIS tests, web tests/build, explicit DDL approval gate and post-publication CI.
8. Preserve the current platform Release Manager and protected `deploy-release.yml`. Production deployment is a separate verified step after source publication.

## EMS-0013 scope

EMS-0013 advanced application/source sequence 12→13 and HANDOFF revision 12→13, set `version.json` to `EMS-0013` / sequence 13 / backend build marker 20, updated backend version sourcing and regression coverage, and introduced a source map and engineering/operations documentation. The permanent receipt records no database migration and successful candidate preflight. Post-publication EMS CI #72 passed. It changed no dispatch permissions, account lifecycle, clinical workflow, Vercel project identity or protected workflow file.

## EMS-0013 deployment prerequisite and current status

The Vercel backend service uses `backend/` as its Root Directory while the canonical version JSON is at repository root. Before deploying/redeploying the source containing the static `../version.json` import, verify that **Include source files outside of the Root Directory** is enabled for the existing backend service. The Vercel dashboard setting and live production `/api/version` were not independently verified in this audit. This is a production-deployment prerequisite; it is no longer an EMS-0013 upload prerequisite because that source release has already been published.

## Consequences

Old releases remain auditable through metadata, receipts and Git history without maintaining duplicate runnable source trees. A package can be source-published and CI-verified but not yet deployed. The Release Manager and live `/api/version` must confirm the final running version. Failed candidate preflight does not publish the source release or consume an applied version sequence.
