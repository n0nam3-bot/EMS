# EMS-0012 — R9 Real-time Transport Decision

## What changed

- Advances public `/api/version` application release metadata to EMS-0012 / sequence 12; backend build marker remains 20. Backend and web version assertions are updated to match.

- Records the R9 transport decision: Vercel Functions WebSockets + managed Redis Pub/Sub, initially evaluating Upstash REST/SSE Subscribe/Publish.
- Defines metadata-only invalidation hints; PostgreSQL and authenticated REST reads remain authoritative.
- Retains current polling and stale-data indicator as permanent fallback/reconciliation.
- Specifies the WebSocket ticket, server-derived tenant isolation, receive-only first phase, reconnect, rate/connection caps, POC acceptance, telemetry and cost measurement.
- Records that the R7 Reports and R8 Audit Trail owner acceptance gates must close before R9 runtime Phase A.

## Release boundary

R9 architecture documentation plus public version metadata only. No WebSocket/runtime implementation, Redis database provisioning, Vercel environment variables, SQL/DDL, RLS/grants, permission changes, account resets or health marker bump. `requires_database: false`.
