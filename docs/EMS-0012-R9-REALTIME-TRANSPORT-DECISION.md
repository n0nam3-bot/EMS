# EMS-0012 — R9 Real-time Transport Decision

**Decision status:** Approved architecture decision for R9; runtime implementation remains gated  
**Release:** EMS-0012 / sequence 12  
**Previous release:** EMS-0011 / sequence 11  
**HANDOFF:** revision 12 (base revision 11)  
**Database migration:** None  
**Runtime feature changes:** None; public release metadata only  
**Health/build marker:** Unchanged at 20  
**Data policy:** Synthetic/demo data only; EMS is not approved for real patient or staff data

## 1. Decision

Adopt **Vercel Functions WebSockets + managed Redis Pub/Sub** as the target transport for the first EMS realtime phase, with **Upstash Redis REST/SSE Subscribe and Publish** as the preferred proof-of-concept integration. Keep the existing REST API authoritative and preserve polling as a permanent recovery/fallback path.

This is an architecture decision plus a public version metadata bump only. `backend/backend_version.js` and its backend/web test expectations advance the shared release identifier to EMS-0012 / sequence 12 while leaving backend build marker 20 unchanged. It does not activate WebSockets, provision a Redis database, add environment variables, change the Vercel project, change dispatch permissions, or authorize real operational data. R9 runtime Phase A must not begin until the R7 Reports and R8 Audit Trail acceptance gates in HANDOFF §9.8 are explicitly closed and recorded.

## 2. Why this fits EMS

- Vercel announced WebSocket support in Functions as generally available on **October 20, 2026**.
- Vercel documents that a WebSocket connection is pinned to the Function instance for its lifetime, but later connections are not guaranteed to land on that instance. Per-instance in-memory socket maps therefore cannot provide cross-instance delivery by themselves.
- Vercel's current realtime example uses Redis Streams and `XREAD BLOCK` to fan events between Function instances. That is a valid alternative, especially when a replayable event backlog is required.
- Upstash Redis REST supports `SUBSCRIBE` over Server-Sent Events and `PUBLISH` over HTTPS. That provides an HTTP-based subscription option suited to an initial serverless proof of concept.

EMS does not need a durable message history in the realtime layer. The realtime channel will carry only **best-effort invalidation hints**; authoritative state remains in PostgreSQL and clients repair missed notifications through normal tenant-scoped REST refreshes and the existing polling fallback. For that reason, Pub/Sub is preferred over Streams for the first phase. If the hosted proof of concept reveals connection-lifetime, reconnect, provider or fan-out limitations, evaluate Redis Streams using a dedicated Redis TCP connection (as in Vercel's example) or a managed realtime broker before enabling the feature.

## 3. Alternatives and decision boundary

| Option | Decision | Rationale |
|---|---|---|
| Existing polling + stale indicator only | Keep as permanent fallback | Already deployed; recovers missed or unavailable realtime notifications. |
| Vercel WebSockets + managed Redis Pub/Sub | **Selected for initial proof of concept** | Uses the existing Vercel project; Redis provides cross-instance fan-out; REST/SSE avoids needing a separate always-on application server or a long-lived raw TCP subscriber for the initial design. |
| Vercel WebSockets + Redis Streams | Retain as fallback option | Vercel documents this pattern; supports cursors/replay, but requires stream retention policy and a dedicated blocking Redis TCP read connection per active Function instance. Durable replay is unnecessary for invalidation-only hints. |
| Separate always-on WebSocket host | Defer | Adds another deployable service, host health/patching, authentication boundary and network dependency. Reconsider only if Vercel's duration/concurrency/regional behavior fails the POC. |
| Third-party realtime broker (Ably/Pusher/etc.) | Defer | Reconsider if the managed Redis proof of concept fails or operational cost/latency is materially worse. |

This decision does not choose a Redis pricing tier. Before provisioning, record expected concurrent sockets, event rate, average connection time, region, reconnect rate, command count and provider limits. Do not invent a monthly cost or production SLA from the architecture alone.

## 4. Event model — notifications only

Initial internal topics:

- `incidents.changed`
- `units.changed`
- `assignments.changed`

Server-to-server envelope:

```json
{
  "schema": 1,
  "event_id": "uuid",
  "tenant_id": "uuid",
  "topic": "incidents.changed",
  "occurred_at": "2026-12-07T00:00:00.000Z"
}
```

The envelope is an internal routing hint. The WebSocket handler verifies the event tenant against the tenant already bound to each authenticated socket, then forwards only a minimal topic/refresh hint. Do not forward incident IDs, patient names, phone numbers, addresses, narratives, PCR fields, override reasons, coordinates, unit identifiers or free-text content.

Publish only after the source database transaction commits. A Redis publish failure must never reverse a successful dispatch transaction. Record a metadata-only operational error and let REST polling/refetch repair the UI. Do not treat Pub/Sub as a source of truth or as a replacement for `incident_events`, audit records, unit status history or assignment history.

## 5. Authentication and isolation

1. First phase WebSockets are **receive-only**. All writes continue through existing authenticated REST routes.
2. Do not put the existing session token in a WebSocket URL, query string, browser logs or Redis payload.
3. The signed-in browser obtains a short-lived, single-use WebSocket ticket through an authenticated REST endpoint. It sends the ticket as its first WebSocket frame; the server consumes it once and binds the connection to the validated user, session and tenant. Reject sockets that do not authenticate promptly.
4. Derive tenant and roles from the existing server-validated session and database membership. Never trust browser-supplied tenant IDs, role names or subscription channel names.
5. Redis credentials and channels are server-only. Use environment-scoped secrets; never expose tokens through `VITE_*` variables or frontend bundles.
6. Revalidate session/account state at a bounded interval and close sockets after deactivation, revocation or expiry. Existing REST authorization and RLS remain mandatory on every data fetch/write.
7. Apply per-user/per-tenant socket caps, ticket rate limits, heartbeat timeouts, maximum message size and bounded outbound queues.
8. Use synthetic/demo data only. The existing deferred dispatch permission matrix remains unchanged; no real-data readiness is implied.

## 6. Reconnect and fallback

- Reconnect using exponential backoff with jitter after network failure, browser sleep/wake, instance recycle or function maximum-duration expiry.
- On initial connection and every reconnect, fetch the same authorized REST resources before reporting the view synchronized.
- Keep existing polling enabled throughout the initial rollout. If WebSocket, ticket, Redis subscription or publish fails, fall back to polling and retain the stale-data indicator.
- Do not claim a board is fresh while both realtime and REST refresh are failing.
- Pub/Sub messages are ephemeral. A client that is disconnected may miss one; a reconnect-time REST refresh is the repair mechanism, not message replay.

## 7. Gated implementation phases

### Phase 0 — prerequisite acceptance (must come first)

Close and record the existing HANDOFF §9.8 gates:

- **R7 Reports:** allowed roles; ordinary role denial; cross-tenant 404; invalid ID 404; metric timestamps from `incident_events`/assignment intervals rather than `unit_status_history`; missing events stay missing; no patient/contact/address/narrative/chart data; desktop and actual-phone checks in Dark and Light.
- **R8 Audit Trail:** only `compliance_officer` and `read_only_auditor`; backend authorization and tenant RLS; read/verify operations audited; hash-chain tamper detection; allowlisted metadata only; no query values, arbitrary reason text, before/after values or sensitive content; desktop and actual-phone checks in Dark and Light.

A green CI run alone does not close these operational acceptance items. Record device/browser, theme, screen and result in HANDOFF, using invented data only.

### Phase A — hosted proof of concept (no dispatch behavior change)

After Phase 0 is recorded complete:

- Verify WebSocket upgrade through the actual EMS `vercel.json` route and current Express/Vercel function entry.
- Verify an Upstash REST/SSE `SUBSCRIBE` remains open for the actual function lifecycle and that `PUBLISH` reaches sockets connected to at least two independent Function instances.
- Verify Tenant A notifications never reach Tenant B sockets under positive and negative tests.
- Verify expired/revoked/deactivated sessions and reused/expired tickets are rejected; a socket cannot perform writes.
- Exercise function recycle/maximum duration, browser sleep/wake, network interruption and Redis outage.
- Verify every reconnect refreshes authoritative REST state before the UI marks itself current.
- Verify polling and the stale indicator work when realtime is disabled or unavailable.
- Inspect WebSocket frames, Redis envelopes and logs to prove no patient/staff/incident details or secrets are exposed.
- Use synthetic tenant/user/call fixtures only. A modest initial target is p95 event-to-refresh initiation under two seconds for 50 concurrent synthetic sockets in the selected region; this is a POC target, not an SLA.

### Phase B — invalidation hints (still feature-flagged)

Only after Phase A passes, publish `incidents.changed`, `units.changed` and `assignments.changed` after successful transactions commit. Keep REST polling on; writes never travel through the socket. Add tenant-isolation, fan-out, reconnect and browser tests.

### Phase C — controlled enablement

Use a server-side `REALTIME_ENABLED` flag defaulting to `false`. Enable only for synthetic/demo test tenants first, and observe socket counts, ticket failures, reconnects, publish errors, fallback frequency, event-to-refresh latency and provider cost before any expansion.

## 8. Environment planning

No Redis database or new Vercel variable is created in EMS-0012. When Phase A is authorized, the proposed server-only variables are:

- `EMS_REALTIME_ENABLED=false`
- `EMS_REALTIME_REDIS_REST_URL`
- `EMS_REALTIME_REDIS_REST_TOKEN`

The secret must exist only in server runtime environments. Select a Redis region based on the existing Vercel Function and PostgreSQL regions after verifying their actual locations. Start with one regional database; do not enable global replication without measured need.

## 9. Acceptance and release gates

EMS-0012 completes the **R9 transport decision** and updates the public release metadata to EMS-0012; it does not deliver realtime functionality. Runtime rollout remains blocked until R7/R8 owner acceptance is recorded and Phase A passes in a hosted Vercel preview/development environment with synthetic data. Before any real dispatch workflow, also close the separate authorization, privacy, hosting/BAA, penetration-test and operational-readiness constraints in HANDOFF §5.4, §10.7 and §10.11.

## 10. Research references

- Vercel WebSocket GA announcement (2026-10-20): https://vercel.com/changelog/websocket-support-is-now-generally-available
- Vercel WebSocket instance pinning and Redis guidance: https://vercel.com/kb/guide/do-vercel-serverless-functions-support-websocket-connections
- Vercel's current WebSocket + Redis Streams example: https://vercel.com/kb/guide/real-time-chat-websockets
- Upstash REST/SSE `SUBSCRIBE` and HTTP `PUBLISH`: https://upstash.com/docs/redis/features/restapi
- Upstash Pub/Sub command semantics: https://upstash.com/docs/redis/commands/pub-sub/subscribe and https://upstash.com/docs/redis/commands/pub-sub/publish
