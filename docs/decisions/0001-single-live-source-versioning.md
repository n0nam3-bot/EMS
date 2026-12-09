# Decision 0001 — One Live Application Source and One Version Authority

**Status:** Accepted and implemented in source. EMS-0014 source publication, candidate preflight and post-publication EMS CI #73 are recorded as successful. The owner reported EMS-0014 as live; the live `/api/version` was not independently retrieved in the EMS-0015 preparation audit.

## Context

Maintaining a complete runnable source tree for every previous release duplicates application code and creates stale imports, deployment ambiguity and multiple competing versions. EMS uses one shared multi-tenant application tree on `main`; old releases remain auditable through Git history and release metadata.

## Decision

1. Keep one active frontend/backend application source tree on `main`. Do not create `versions/EMS-####/` runnable copies.
2. Keep `releases/EMS-####/` for metadata, manifest, changelog, deployment receipt and narrow audit/backup files only.
3. Root `version.json` is the sole application-version authority: `version`, matching `sequence` and independent positive `backend_build`.
4. `backend/backend_version.js` imports and validates that JSON. `GET /api/version` supplies the same release to company About EMS, platform version visibility and Release Manager verification.
5. `.ems-project.json` is the Protocol v3 registry. Update it with `project_registry.mode: merge_current`; never delete it or replace its runtime history with a partial snapshot.
6. The package filename, manifest release ID/sequence, root version, backend API and permanent release receipt must agree.
7. Retain Protocol v3 exact source/payload validation, candidate backend/PostGIS tests, web tests/build, explicit DDL approval and post-publication CI.
8. Keep source publication and production deployment separate. Use the existing Release Manager and protected `deploy-release.yml`.
9. Documentation-only releases advance the shared application sequence where required by the installed registry contract, but do not increment `backend_build` unless backend implementation/build behavior changes.

## Evidence boundary

EMS-0014's permanent release receipt records candidate preflight success and EMS CI #73 passed on the apply commit. The owner reported EMS-0014 as live; this is owner-reported, not independently verified live API evidence. For every subsequent release, inspect the new permanent receipt, post-publication CI and separate Vercel/live version evidence. Never infer deployment from extraction or source publication.
