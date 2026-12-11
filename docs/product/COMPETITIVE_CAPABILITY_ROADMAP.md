# EMS Competitive Platform Capability Roadmap

> **Product objective:** build EMS into a cohesive, enterprise-capable emergency medical services operations platform that can compete across the workflows covered by ESO, ImageTrend and Traumasoft. This document defines the target and acceptance standard; it does not claim that every capability is currently implemented.
>
> **Baseline:** EMS-0037 planning increment · current source baseline EMS-0036 · `version.json` backend build marker 20.

## 1. Product standard

EMS must connect the operational, clinical and financial lifecycle rather than present disconnected modules. A core incident should be traceable from call intake and dispatch through unit/crew response, field documentation, clinical review, billing, reimbursement and agency performance reporting. Information should be entered once where possible, reused through authorized interfaces, and auditable at each handoff.

The competitive bar is not visual imitation or a feature checklist. Each workflow must be reliable, secure, usable on a phone/tablet/desktop as appropriate, tenant-isolated, and covered by meaningful automated and owner acceptance tests.

## 2. Public competitor capability scan

This is a review of vendors' public product descriptions as of 2026-12-10. These are vendor-stated capabilities, not independent verification of product quality, customer outcomes, pricing or implementation fit.

| Platform | Publicly described capability areas | EMS product implication |
|---|---|---|
| [ESO EMS](https://www.eso.com/ems/) | CAD/Logis Dispatch, patient care documentation/EHR, fleet and field operations, scheduling/personnel, Logis Billing, analytics and insights; ESO also describes hospital data exchange and registry reporting. | Treat incident, clinical, personnel, fleet, billing and analytics workflows as one connected system. |
| [ImageTrend Elite for EMS](https://www.imagetrend.com/platform/epcr-software/) | Configurable ePCR forms, automated data capture and validation, AI-assisted documentation, CQI/quality tooling, report writing and integrations. [Billing Bridge](https://www.imagetrend.com/platform/billing-software/) links billing with ePCR data. | Make clinical documentation configurable and validated, connect QA/QI and billing without duplicate entry, and make integrations explicit. |
| [Traumasoft](https://traumasoft.com/complete-system-for-ems/) | Unified CAD, ePCR, billing, scheduling/workforce, AI-assisted QA/QI and reporting; its [features overview](https://traumasoft.com/features/) also describes fleet, GPS, asset and inventory capabilities. | Compete on end-to-end operational continuity, fleet/asset readiness and exception-driven quality/billing workflows. |

Vendor pages can change. Re-check them before making later market or capability claims. Do not copy vendor marketing language into EMS acceptance criteria without translating it into observable user workflows and tests.

## 3. Target capability map

| Capability domain | Target end-to-end workflow | Acceptance evidence required |
|---|---|---|
| CAD and dispatch | Intake → call classification/priority → location validation → dispatch queue → unit recommendation/assignment → acknowledgement → en-route/on-scene/transport/clear milestones → closeout. | Timestamp and status integrity; assignment conflict handling; unit availability and crew qualifications; mutual-aid boundaries; dispatch audit trail; map/address usability; resilient refresh/reconciliation. |
| Field and mobile operations | Crew receives assignment → reviews incident details → updates response milestones → records operational actions → completes handoff/closeout. | Phone/tablet usability; safe offline/delayed-network behavior where supported; no silent loss or duplicate submission; authenticated REST/database reads remain authoritative. |
| ePCR and clinical documentation | Incident context flows into patient-care chart → assessments/vitals/procedures/medications/narrative/attachments → validation → provider completion/signatures → authorized review and export. | Applicable NEMSIS/state dataset validation; required-field and chronology checks; correction/version history; clinician workflow usability; access boundaries; no autonomous clinical decisions. |
| QA/QI and compliance | Completed chart enters role-authorized review → rules and human review identify exceptions → feedback/correction → closure and trend analysis. | Read-only vs write-capable roles are explicit; reviewer decisions audited; reproducible criteria; no cross-tenant leakage; clinical rules reviewed by authorized subject-matter owners. |
| Workforce and scheduling | Employee qualifications/availability → shift assignment → crew seat/role → unit and vehicle association → coverage/readiness checks → attendance/change history. | Assigned unit, current role and vehicle are visible; driver eligibility is an employee-level attribute; expired/missing credentials and unavailable personnel block invalid assignments; authorized changes are audited. |
| Fleet and asset readiness | Vehicle/equipment records → inspection/checklist → defect/out-of-service status → maintenance/work order → return-to-service approval → readiness reporting. | Inspection history; defect severity and escalation; role-gated signoff; inventory/asset traceability; vehicle/crew assignment honors out-of-service state. |
| Billing and revenue cycle | Completed clinical/transport record → billing-ready validation → payer/coverage and coding review → claim generation/submission → remittance/payment → denial/appeal/adjustment → reconciliation. | No duplicate re-keying of chart data; eligibility/medical-necessity exceptions surfaced; complete claim/audit trail; role separation; idempotent interfaces; financial reporting reconciles to source records. |
| Reports and intelligence | Authorized user selects a governed dataset → configures filters/groupings/visuals → previews → schedules/exports → shares within allowed scope. | Tenant-scoped server-side read-only data gateway; field/row permissions; reproducible totals; export correctness; report versioning/audit; accessibility and mobile review. No browser SQL, DDL or direct database access. |
| Interoperability | Validated exchange with state EMS systems/registries, hospitals/HIEs, billing services and approved agency tools. | Versioned contracts; NEMSIS and applicable jurisdictional requirements; secure transport; identity/matching safeguards; retries/idempotency; acknowledgements/reconciliation; no silent data loss. |
| Agency and platform administration | Agency configures users, roles, stations, units, protocols, forms, operational settings and integrations under platform controls. | Tenant isolation in PostgreSQL/RLS and server-side authorization; least privilege; MFA/session controls; immutable audit; configuration history; support access is limited and logged. |
| Analytics and decision support | Leadership monitors operational, clinical, workforce, fleet and financial measures; investigates trends and acts on explainable exceptions. | Metric definitions and source lineage; time-window consistency; drill-through permissions; no fabricated metrics; decision support does not replace clinical/dispatch judgment. |
| AI-assisted workflows | Optional assistance drafts or highlights documentation/quality/billing exceptions for human review. | Clearly disclosed assistance; human approval before records/actions are committed; provenance; safe failure; measurable false-positive/negative review; no autonomous dispatch, diagnosis, treatment or claim submission. |

## 4. Staged build order

### Stage A — Finish and trust the existing operational foundation

Close the known R17 Light/Dark visual acceptance and R18 staffing/driver-eligibility acceptance. Verify Dispatch freshness and lifecycle behavior on desktop and phone. Stabilize unit/crew/vehicle relationships and assignment constraints before expanding workforce features.

### Stage B — Connect incident-to-field-to-clinical workflows

Ensure dispatch data becomes a consistent field assignment and authorized ePCR context. Complete field/mobile workflows, chart completeness, validation, signatures, correction history and clinically governed QA/QI. Preserve tenant and role controls at every API/database boundary.

### Stage C — Build the revenue cycle on trusted source records

Add billing readiness, coding/claim workflows, submission state, payment/remittance reconciliation, denials and appeals as separate vertical slices. Keep clinical documentation authoritative and minimize duplicate data entry. Do not add production DDL without an explicit, separately approved migration package.

### Stage D — Interoperability and fleet/workforce depth

Add governed state/hospital/billing integrations and improve fleet, equipment, credential and schedule readiness. Every connector needs a contract, test fixtures with invented data, retry/reconciliation behavior, and operational ownership.

### Stage E — Reporting, analytics and assisted intelligence

Complete Report Studio engine evaluation before adoption. Build a secure server-side reporting gateway, report designer/renderers, audit/versioning and governed metrics in separate increments. Add AI assistance only after source data quality, human-review controls and measurement gates exist.

### Stage F — Enterprise readiness

Prove performance, availability, backup/restore, incident response, monitoring, disaster recovery, accessibility, integration operations, tenant isolation and independent security/privacy/clinical review. Production readiness is an explicit approval, not an inference from a green CI run.

## 5. Release discipline

- Deliver one cohesive, independently testable workflow slice per release. Do not bundle unrelated database, permission, authentication, clinical and UI redesign work.
- Preserve one active application tree and the single shared application version in root `version.json`. Company-specific versions are not supported by the current shared deployment model.
- PostgreSQL remains authoritative. Enforce tenant scope and authorization server-side; frontend visibility is not authorization.
- New tenant-owned tables require RLS, least-privilege grants/revokes, idempotent migrations and restricted-role integration tests. Production DDL requires explicit declaration and separate owner approval.
- Real-time events remain metadata-only invalidation hints; authenticated reads and polling/reconciliation remain authoritative.
- Use invented/demo data only. No real patient, staff, billing, credentials or confidential agency data belongs in source, tests, packages or logs.
- Treat candidate preflight, publication receipt, post-publication CI, Vercel deployment, live version endpoint and owner/browser acceptance as distinct gates.

## 6. Immediate implementation queue

| Order | Work item | Why it comes next | Completion gate |
|---|---|---|---|
| 1 | R18 staffing and driver eligibility | Existing acceptance gap; a safe dispatch/crew assignment depends on accurate personnel, role and vehicle state. | Employee-level eligibility, assigned-unit/current-role/current-vehicle display, assignment enforcement, audit and API/UI regression tests. |
| 2 | R17 Light/Dark visual acceptance | Existing owner-reported usability issues affect everyday operations. | All listed screens/states checked in both themes at desktop and phone widths; no unreadable controls or selections. |
| 3 | Dispatch and field lifecycle gaps | Establish reliable source records before clinical/billing expansion. | Full incident lifecycle and unit state tests, assignment race tests, offline/retry/reconciliation tests where applicable. |
| 4 | ePCR/QA-QI vertical slice | Clinical record quality underpins downstream workflows. | Clinician workflow review, dataset validation, audit/correction history and tenant/role tests. |
| 5 | Billing foundation | Revenue cycle requires stable, complete clinical/transport data. | End-to-end synthetic claim, exception, remittance and denial test with audit reconciliation. |
| 6 | Report Studio decision and governed gateway | Reporting needs a safe, maintainable engine and permission-filtered data. | Actual NextReport evidence review; manual designer gates; fallback if any critical gate fails; read-only tenant-scoped gateway tests. |

This queue is a working order, not permission to bundle all six items into one release. The next functional increment should remain the R18 staffing/driver-eligibility slice unless newly verified repository evidence identifies a blocking dependency.

## 7. Reference links

- [ESO EMS platform](https://www.eso.com/ems/)
- [ESO EHR](https://www.eso.com/ems/ehr/)
- [ImageTrend ePCR](https://www.imagetrend.com/platform/epcr-software/)
- [ImageTrend Billing Bridge](https://www.imagetrend.com/platform/billing-software/)
- [Traumasoft complete EMS platform](https://traumasoft.com/complete-system-for-ems/)
- [Traumasoft features](https://traumasoft.com/features/)
