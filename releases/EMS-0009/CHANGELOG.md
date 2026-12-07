# EMS-0009 — Dispatch care-level validation and fail-closed recommendations

## Summary

- Removes the dispatch console's priority-based inference of BLS versus ALS.
- Normalizes only the incident's explicit API `capability_needed` value and accepts the supported values BLS, ALS and CCT.
- Displays **CARE LEVEL NOT RECORDED** when the API value is missing or unsupported, with instructions to edit the call and record its requirement.
- Suppresses automatic unit recommendations until a valid requirement is present.
- Requires an explicit BLS/ALS/CCT selection before an existing incident with a missing or invalid care level can be saved from the edit form; both button state and submit handler enforce this; new calls retain their existing BLS default.
- Keeps priority-based queue urgency/response targets, distance ranking, existing advisory mismatch behavior and manual dispatcher assignment controls unchanged.
- Adds focused regression tests for value validation, independence from priority, recommendation suppression and matching behavior.
- Updates the root HANDOFF and the per-release audit/manifest records.

## Safety and scope

- No database DDL or migration. The existing upgrade path already adds `incidents.capability_needed`; this release only consumes the explicit API value.
- No backend runtime change, dispatch permission change, tenant/RLS change, patient/staff data change, account bootstrap/reset, or health build-marker change.
- Automatic suggestions remain advisory and do not make assignments. Missing/invalid clinical capability fails closed for automated recommendations while leaving the existing manual dispatch flow unchanged.
- Manifest declares `requires_database: false`; account-owner and platform-admin setup/reset options remain OFF.

## Publication status

Prepared as an upload-ready Protocol-v3 candidate. It is not yet uploaded, applied, CI-accepted or deployed. The installed updater must pass backend/PostGIS tests, web/Vitest tests and the production build before publication.
