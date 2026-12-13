# EMS Documentation


Current development delta: EMS-0050 adds the tenant-scoped clinical encryption key-provider boundary and bounded rotation workflow. It is environment-keyring-backed, not cloud KMS, and does not authorize live patient data.
Use this page to find the right document. Each document should have one clear responsibility; avoid copying the same instructions into several places.
## Start by role
| You are… | Read this first |
|---|---|
| The owner using GitHub on a phone | [`operations/OWNER_GUIDE.md`](operations/OWNER_GUIDE.md) |
| A new AI chat or developer | [`../HANDOFF.md`](../HANDOFF.md), [`../AGENTS.md`](../AGENTS.md), then [`../PROJECT_MAP.md`](../PROJECT_MAP.md) |
| Learning what EMS is intended to do | [`product/PRODUCT_OVERVIEW.md`](product/PRODUCT_OVERVIEW.md) |
| Understanding system boundaries | [`architecture/SYSTEM_OVERVIEW.md`](architecture/SYSTEM_OVERVIEW.md) and [`architecture/INVARIANTS.md`](architecture/INVARIANTS.md) |
| Finding source files and their entrypoint relationships | [`architecture/SOURCE_INVENTORY.md`](architecture/SOURCE_INVENTORY.md), [`architecture/audits/EMS-0031-reference-audit.md`](architecture/audits/EMS-0031-reference-audit.md) and [`../PROJECT_MAP.md`](../PROJECT_MAP.md) |
| Understanding the intended final structure and migration order | [`architecture/TARGET_ARCHITECTURE.md`](architecture/TARGET_ARCHITECTURE.md), [`architecture/INCIDENT_ROUTER_MIGRATION_REVIEW.md`](architecture/INCIDENT_ROUTER_MIGRATION_REVIEW.md), [`architecture/FLEET_ROUTER_MIGRATION_REVIEW.md`](architecture/FLEET_ROUTER_MIGRATION_REVIEW.md) and [`architecture/SCHEDULE_ROUTER_MIGRATION_REVIEW.md`](architecture/SCHEDULE_ROUTER_MIGRATION_REVIEW.md), plus [`architecture/UNITS_ROUTER_MIGRATION_REVIEW.md`](architecture/UNITS_ROUTER_MIGRATION_REVIEW.md) and [`architecture/COMPLIANCE_ROUTER_MIGRATION_REVIEW.md`](architecture/COMPLIANCE_ROUTER_MIGRATION_REVIEW.md), plus [`architecture/FACILITIES_ROUTER_MIGRATION_REVIEW.md`](architecture/FACILITIES_ROUTER_MIGRATION_REVIEW.md) and [`architecture/INSPECTIONS_ROUTER_MIGRATION_REVIEW.md`](architecture/INSPECTIONS_ROUTER_MIGRATION_REVIEW.md) |
| Auditing imports, references and possible rename candidates | [`architecture/REFERENCE_AUDIT.md`](architecture/REFERENCE_AUDIT.md) and [`architecture/ENTRYPOINT_AUDIT_MODEL.md`](architecture/ENTRYPOINT_AUDIT_MODEL.md) |
| Running or reviewing tests | [`quality/TESTING_AND_ACCEPTANCE.md`](quality/TESTING_AND_ACCEPTANCE.md) |
| Reviewing deployment/configuration | [`../DEPLOYMENT.md`](../DEPLOYMENT.md) |
| Planning the next work | [`roadmap/ROADMAP.md`](roadmap/ROADMAP.md) |
## Document catalogue
### Product
- [`product/PRODUCT_OVERVIEW.md`](product/PRODUCT_OVERVIEW.md) — audiences, application areas, current implementation boundary and product principles.
- [`product/COMPETITIVE_CAPABILITY_ROADMAP.md`](product/COMPETITIVE_CAPABILITY_ROADMAP.md) — target workflows and observable acceptance standards for an integrated EMS platform.
- [`product/PCR_CLINICAL_RECORD_FOUNDATION.md`](product/PCR_CLINICAL_RECORD_FOUNDATION.md) — published EMS-0048 encrypted clinical-details design, API behavior, limitations and go-live gates.
- [`product/PCR_CLINICAL_KEY_ROTATION.md`](product/PCR_CLINICAL_KEY_ROTATION.md) — EMS-0050 environment-backed key-provider boundary, tenant-scoped rotation, finalized-record safeguards and key-retirement limits.
### Current source status
EMS-0049 is the applied source baseline at `98b2c515ba2c8f57c669fe3db09d4ce6a686eaf0` (sequence 49, HANDOFF revision 49, backend build 20). Its deployment receipt records successful candidate backend/PostgreSQL 16 + PostGIS tests, all web tests and production build, with `requires_database:false`. Post-publication CI on the exact EMS-0049 apply commit, Vercel Production source alignment and live `/api/version` were not independently confirmed in the EMS-0049 review. EMS-0048 post-publication EMS CI #139 passed on its exact apply commit `09fd14c7ff8ea545c9fe8d6de7fa1da3b1f806bc`.
Every company uses the one version from `main`; the old Release Manager/deploy-release historical selector is abandoned/dormant. EMS-0048 established encrypted persistence for the patient-demographics and assessment payload attached to existing PCRs. It did not encrypt the separate vitals, procedures, medications, disposition or narrative resources, add signatures/private object storage, or validate NEMSIS submissions. The EMS-0050 package adds an environment-backed key-provider boundary and controlled tenant-scoped re-encryption for eligible non-finalized encrypted-detail rows; it is not cloud KMS/HSM, escrow or tested recovery. EMS-0031 remains the latest generated application-source audit and is historical.
### Architecture
- [`architecture/SYSTEM_OVERVIEW.md`](architecture/SYSTEM_OVERVIEW.md) — browser/API/database flow, hosting and version/release boundaries.
- [`architecture/INVARIANTS.md`](architecture/INVARIANTS.md) — rules every change must preserve.
- [`architecture/REPORTING_ENGINE_EVALUATION.md`](architecture/REPORTING_ENGINE_EVALUATION.md) — NextReport source/package review, isolated proof-of-concept gates and the required fallback if it does not fit EMS.
- [`architecture/TARGET_ARCHITECTURE.md`](architecture/TARGET_ARCHITECTURE.md) — destination tree, module ownership, completed and upcoming migration gates, and safety constraints.
- [`architecture/INCIDENT_ROUTER_MIGRATION_REVIEW.md`](architecture/INCIDENT_ROUTER_MIGRATION_REVIEW.md) — completed EMS-0023 incident route-path migration and alias-removal gate.
- [`architecture/FLEET_ROUTER_MIGRATION_REVIEW.md`](architecture/FLEET_ROUTER_MIGRATION_REVIEW.md) — completed EMS-0024 Fleet route-path migration, existing behavior coverage and compatibility-alias gate.
- [`architecture/SCHEDULE_ROUTER_MIGRATION_REVIEW.md`](architecture/SCHEDULE_ROUTER_MIGRATION_REVIEW.md) — completed EMS-0025 Schedule API regression gate and EMS-0026 Schedule route-path migration.
- [`architecture/SOURCE_INVENTORY.md`](architecture/SOURCE_INVENTORY.md) — detailed route/console wiring snapshot and naming candidates, with its historical audit baseline identified.
- [`architecture/ENTRYPOINT_AUDIT_MODEL.md`](architecture/ENTRYPOINT_AUDIT_MODEL.md) — how production, operations and test roots are classified.
- [`architecture/REFERENCE_AUDIT.md`](architecture/REFERENCE_AUDIT.md) — run the static reference scanner and interpret findings safely.
- [`architecture/audits/EMS-0027-reference-audit.md`](architecture/audits/EMS-0027-reference-audit.md) — published post-Units-migration static audit (EMS-0027).
- [`architecture/audits/EMS-0029-reference-audit.md`](architecture/audits/EMS-0029-reference-audit.md) — published post-Compliance route-migration audit.
- [`architecture/audits/EMS-0030-reference-audit.md`](architecture/audits/EMS-0030-reference-audit.md) — published post-Facilities report.
- [`architecture/audits/EMS-0031-reference-audit.md`](architecture/audits/EMS-0031-reference-audit.md) — published post-Inspections report from the exact EMS-0031 candidate tree (173 files, 101 source modules, 196 resolved dependencies, zero unresolved imports/local links). This remains an immutable historical snapshot, not an EMS-0048 scan.
- [`architecture/UNITS_ROUTER_MIGRATION_REVIEW.md`](architecture/UNITS_ROUTER_MIGRATION_REVIEW.md) — completed EMS-0027 Units route-path migration and compatibility-alias review.
- [`architecture/COMPLIANCE_ROUTER_MIGRATION_REVIEW.md`](architecture/COMPLIANCE_ROUTER_MIGRATION_REVIEW.md) — completed EMS-0029 Compliance route-path migration and read-only PCR Review invariants.
- [`architecture/FACILITIES_ROUTER_MIGRATION_REVIEW.md`](architecture/FACILITIES_ROUTER_MIGRATION_REVIEW.md) — EMS-0030 Facilities path migration and preserved tenant/role/geocoding contract.
- [`architecture/INSPECTIONS_ROUTER_MIGRATION_REVIEW.md`](architecture/INSPECTIONS_ROUTER_MIGRATION_REVIEW.md) — EMS-0031 Inspections path migration and preserved authentication/role/tenant contract.
- [`architecture/audits/EMS-0025-reference-audit.md`](architecture/audits/EMS-0025-reference-audit.md) — immutable pre-Schedule-migration report with the API regression test root.
- [`architecture/audits/EMS-0023-reference-audit.md`](architecture/audits/EMS-0023-reference-audit.md) — immutable post-incident migration audit.
- [`architecture/audits/EMS-0020-reference-audit.md`](architecture/audits/EMS-0020-reference-audit.md) — preserved historical expanded audit baseline; do not treat its counts as current.
### Operations
- [`operations/OWNER_GUIDE.md`](operations/OWNER_GUIDE.md) — the normal mobile upload flow and what to inspect after it.
- [`operations/UPDATE_PROCESS.md`](operations/UPDATE_PROCESS.md) — short entry point to the canonical update instructions.
- [`../DEPLOYMENT.md`](../DEPLOYMENT.md) — technical configuration, database and CI reference.
### Quality and planning
- [`quality/TESTING_AND_ACCEPTANCE.md`](quality/TESTING_AND_ACCEPTANCE.md) — exact commands and acceptance evidence.
- [`roadmap/ROADMAP.md`](roadmap/ROADMAP.md) — prioritized work and closure criteria.
- [`decisions/`](decisions/README.md) — accepted architecture decisions.
- [`features/`](features/README.md) — detailed feature specifications as they are created.
- [`history/`](history/README.md) — preserved historical material, not current operating instructions.
## Which source wins?
- `version.json` owns the application version.
- `.ems-project.json` owns Protocol v3 release/HANDOFF registry state.
- `HANDOFF.md` owns concise current project status and next step.
- `AGENTS.md` owns permanent AI working rules.
- `PROJECT_MAP.md` and `project-map.json` own human and machine source navigation.
- `TARGET_ARCHITECTURE.md` owns the proposed destination structure and migration contract.
- `SOURCE_INVENTORY.md` records detailed wiring at its stated source baseline; the newest versioned audit report owns current static scan measurements.
- `DEPLOYMENT.md` owns technical hosting/configuration; `OWNER_GUIDE.md` owns the phone-friendly owner workflow.
- `INVARIANTS.md` owns durable safety/architecture constraints.
When evidence disagrees, verify the repository, release receipt, Actions run and live deployment. Do not silently choose the newest-looking paragraph.

