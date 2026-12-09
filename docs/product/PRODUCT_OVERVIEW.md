# EMS Product Overview

## Purpose

EMS is a shared, multi-tenant dispatch and operations platform for ground ambulance agencies. Its intended scope includes incident intake and dispatch, unit/crew operations, scheduling, field use, clinical documentation, QA/QI, compliance, reporting, audit and platform administration.

The product goal is to make demanding EMS work clear, reliable and efficient. Feature count is not the measure of success: workflows must be safe, understandable, consistent and practical for the people using them.

## People and responsibilities

| User group | Main needs |
|---|---|
| Dispatchers | Receive and prioritize calls, capture locations, select resources, track call/unit state and maintain a clear incident timeline. |
| Field personnel | See their assigned unit/call, understand their current role and report status/location through the intended workflow. |
| Supervisors/operations staff | See staffing and unit readiness, manage operational assignments and monitor service activity. |
| Schedulers | Organize shifts and allow personnel to view schedules. |
| Clinical/QA personnel | Complete supported patient-care documentation and review workflows with appropriate privacy controls. |
| Compliance/audit personnel | Review certifications, inspections, reports and audit evidence according to their authorization. |
| Company administrators | Manage agency users and operational configuration within their tenant. |
| Platform administrators | Manage platform-level company/account operations through a separate administrative boundary. |

## Current application areas

The signed-in UI currently includes Dispatch, OPS, Schedule, Field Unit, ePCR, QA/QI, Reports, Audit Trail, Compliance, Team and Platform. Each destination has a current source owner documented in [`PROJECT_MAP.md`](../../PROJECT_MAP.md).

Important distinction: a screen, button, database table or API route being present does not prove that the complete business workflow is finished, secure for production or accepted by the owner. The current evidence and gaps are in [`HANDOFF.md`](../../HANDOFF.md) and [`ROADMAP.md`](../roadmap/ROADMAP.md).

## Product principles

1. **Operational clarity:** show the next useful action and the state of resources without burying people in configuration.
2. **Low-friction workflows:** reduce repeated entry, unnecessary navigation and ambiguous controls.
3. **Consistent experience:** shared terminology, spacing, controls, validation, theme behavior and responsive layout.
4. **Fail-safe behavior:** protect against duplicate actions, partial updates, stale status and silent data loss.
5. **Role-aware, server-enforced security:** user interface visibility is not authorization; API and database rules enforce access.
6. **Traceability:** consequential updates have an identifiable actor and durable audit evidence.
7. **Incremental reliability:** tests and acceptance criteria accompany cross-module changes.
8. **Mobile-aware design:** owner administration and field workflows must remain usable on phones and tablets where intended.

## Data and readiness boundary

EMS is not approved for real patient or staff information. Use invented/demo data only. The platform still requires documented security, privacy, clinical, hosting and operational readiness work, independent review and explicit owner approval before real-data use or an operational pilot.

Do not describe the application as HIPAA-compliant, certified, production-ready or suitable for emergency operations without the evidence and approvals required for those claims.

## Competitive product direction

Use ESO, CreativeEMS and other established systems as public research comparators, not templates to copy. Verify current capabilities and real user feedback before benchmarking. Translate supported findings into specific EMS usability or reliability improvements; do not make unsupported claims about competitor defects.
