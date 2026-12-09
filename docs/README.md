# EMS Documentation

Use this page to find the right document. Each document should have one clear responsibility; avoid copying the same instructions into several places.

## Start by role

| You are… | Read this first |
|---|---|
| The owner using GitHub on a phone | [`operations/OWNER_GUIDE.md`](operations/OWNER_GUIDE.md) |
| A new AI chat or developer | [`../HANDOFF.md`](../HANDOFF.md), [`../AGENTS.md`](../AGENTS.md), then [`../PROJECT_MAP.md`](../PROJECT_MAP.md) |
| Learning what EMS is intended to do | [`product/PRODUCT_OVERVIEW.md`](product/PRODUCT_OVERVIEW.md) |
| Understanding system boundaries | [`architecture/SYSTEM_OVERVIEW.md`](architecture/SYSTEM_OVERVIEW.md) and [`architecture/INVARIANTS.md`](architecture/INVARIANTS.md) |
| Finding source files and their entrypoint relationships | [`architecture/SOURCE_INVENTORY.md`](architecture/SOURCE_INVENTORY.md) and [`../PROJECT_MAP.md`](../PROJECT_MAP.md) |
| Auditing imports, references and possible rename candidates | [`architecture/REFERENCE_AUDIT.md`](architecture/REFERENCE_AUDIT.md) |
| Running or reviewing tests | [`quality/TESTING_AND_ACCEPTANCE.md`](quality/TESTING_AND_ACCEPTANCE.md) |
| Reviewing deployment/configuration | [`../DEPLOYMENT.md`](../DEPLOYMENT.md) |
| Planning the next work | [`roadmap/ROADMAP.md`](roadmap/ROADMAP.md) |

## Document catalogue

### Product
- [`product/PRODUCT_OVERVIEW.md`](product/PRODUCT_OVERVIEW.md) — audiences, application areas, current implementation boundary and product principles.

### Architecture
- [`architecture/SYSTEM_OVERVIEW.md`](architecture/SYSTEM_OVERVIEW.md) — browser/API/database flow, hosting and version/release boundaries.
- [`architecture/INVARIANTS.md`](architecture/INVARIANTS.md) — rules every change must preserve.
- [`architecture/SOURCE_INVENTORY.md`](architecture/SOURCE_INVENTORY.md) — observed backend route registration, browser entrypoint, console wiring, shared services and naming candidates.
- [`architecture/REFERENCE_AUDIT.md`](architecture/REFERENCE_AUDIT.md) — run the static reference scanner and interpret its findings safely.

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
- `HANDOFF.md` owns the concise current project status and next step.
- `AGENTS.md` owns permanent AI working rules.
- `PROJECT_MAP.md` and `project-map.json` own human and machine source navigation.
- `DEPLOYMENT.md` owns technical hosting/configuration; `OWNER_GUIDE.md` owns the phone-friendly owner workflow.
- `INVARIANTS.md` owns durable safety/architecture constraints.

When evidence disagrees, verify the repository, release receipt, Actions run and live deployment. Do not silently choose the newest-looking paragraph.
