# EMS — Dispatch & Operations Platform

EMS is a multi-tenant web platform for emergency medical services agencies. It combines dispatch and incident management, field operations, staffing, scheduling, fleet/compliance, clinical documentation, reporting and platform administration.

> **Development and data boundary:** EMS is not approved for real patient or staff information. Use invented/demo data only until the documented security, privacy, clinical, hosting and operational readiness gates are completed and explicitly approved.

| | |
|---|---|
| Live development site | <https://ems-delta-indol.vercel.app/> |
| Public repository | <https://github.com/n0nam3-bot/EMS> |
| Current operating status | [`HANDOFF.md`](HANDOFF.md) |
| Product and documentation index | [`docs/README.md`](docs/README.md) |
| Human-readable source map | [`PROJECT_MAP.md`](PROJECT_MAP.md) |
| Detailed source/dependency inventory | [`docs/architecture/SOURCE_INVENTORY.md`](docs/architecture/SOURCE_INVENTORY.md) |
| Static reference audit and rename safety | [`docs/architecture/REFERENCE_AUDIT.md`](docs/architecture/REFERENCE_AUDIT.md) |
| AI engineering rules | [`AGENTS.md`](AGENTS.md) |
| Deployment reference | [`DEPLOYMENT.md`](DEPLOYMENT.md) |

## What EMS contains

The signed-in application currently exposes these role-filtered destinations. A user with more than one role may see more than one destination. **Navigation visibility is not an authorization boundary**; access must still be enforced by the API and database.

| Destination | Current purpose |
|---|---|
| Dispatch | Incident queue, call intake, address search/manual map pinning, unit assignment and call lifecycle actions. |
| OPS | Unit crewing, staffing and operational vehicle assignment. |
| Schedule | Agency shifts and personal schedule views. |
| Field Unit | Crew-facing unit/call view, status and location reporting. |
| ePCR | Patient-care charting for the clinical fields currently implemented. |
| QA/QI | Clinical chart review and return/approval workflow. |
| Reports | Operational and response reporting. |
| Audit Trail | Read-only audit search, filtering, paging and per-tenant hash-chain verification. |
| Compliance | Certifications, inspections and fleet-related compliance tools. |
| Team | Personnel, units and related agency administration. |
| Platform | Separate platform-administrator company and account management. |

A screen or API route being present does not mean every planned workflow is complete or approved for live operations. See the current [`roadmap`](docs/roadmap/ROADMAP.md) and [`product overview`](docs/product/PRODUCT_OVERVIEW.md).

## Technology at a glance

- **Web:** React and Vite.
- **API:** Node.js and Express.
- **Data:** PostgreSQL with PostGIS.
- **Tenant isolation:** PostgreSQL row-level security and server-side tenant context, not browser filtering.
- **Hosting:** Existing Vercel project, with web and backend service roots described in [`DEPLOYMENT.md`](DEPLOYMENT.md).
- **Release delivery:** Protected Protocol v3 upload workflow; one validated ZIP goes directly into `uploads/`.

Read [`docs/architecture/SYSTEM_OVERVIEW.md`](docs/architecture/SYSTEM_OVERVIEW.md) for the boundaries and data flow.

## Start here

- **Owner using a phone:** [`Mobile owner guide`](docs/operations/OWNER_GUIDE.md)
- **New developer or AI chat:** [`HANDOFF.md`](HANDOFF.md), then [`AGENTS.md`](AGENTS.md) and [`PROJECT_MAP.md`](PROJECT_MAP.md)
- **How the product is intended to work:** [`Product overview`](docs/product/PRODUCT_OVERVIEW.md)
- **How the system is structured:** [`System overview`](docs/architecture/SYSTEM_OVERVIEW.md), [`safety invariants`](docs/architecture/INVARIANTS.md) and [`source inventory`](docs/architecture/SOURCE_INVENTORY.md)
- **How to run tests:** [`Testing and acceptance`](docs/quality/TESTING_AND_ACCEPTANCE.md)
- **What remains to be built:** [`Roadmap`](docs/roadmap/ROADMAP.md)

## Repository integrity checks

Run `node scripts/check-project-map.mjs` to validate the mapped critical paths and `node scripts/check-repository-references.mjs` to audit literal relative imports, candidate-name references and local Markdown links. The reference scanner is a review aid; it does not authorize file deletion. See [`reference audit guide`](docs/architecture/REFERENCE_AUDIT.md).

## Version and release records

- Root [`version.json`](version.json) is the single application-version authority.
- [`backend/backend_version.js`](backend/backend_version.js) validates and exposes that version through `GET /api/version`.
- [`.ems-project.json`](.ems-project.json) is the Protocol v3 release/HANDOFF registry. It is not a second application-version source.
- `releases/EMS-####/` contains release metadata, receipts and narrowly justified audit backups, not duplicate runnable application versions.

The source release, post-publication CI, production deployment and live `/api/version` confirmation are separate evidence states. Do not infer one from another.
