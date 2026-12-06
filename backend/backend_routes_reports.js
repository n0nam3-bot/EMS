// Reports are an operational view of what the agency's append-only call timeline
// recorded. Patient/contact/narrative fields are deliberately not returned here.
import express from "express";
import { withTenant } from "./backend_db.js";
import { requireAuth, requireRole } from "./backend_auth.js";

const router = express.Router();
router.use(requireAuth);
const REPORTERS = requireRole("supervisor", "it_admin", "compliance_officer", "read_only_auditor");
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EVENT_LEG_CTE = `
  legs AS (
    SELECT a.incident_id, a.unit_id, a.assigned_at, a.unassigned_at,
           en.en_route_at, sc.on_scene_at
    FROM incident_unit_assignments a
    JOIN calls c ON c.incident_id = a.incident_id
    LEFT JOIN LATERAL (
      SELECT e.occurred_at AS en_route_at
      FROM incident_events e
      WHERE e.incident_id = a.incident_id AND e.unit_id = a.unit_id
        AND e.kind = 'unit_en_route'
        AND e.occurred_at >= a.assigned_at
        AND (a.unassigned_at IS NULL OR e.occurred_at <= a.unassigned_at)
      ORDER BY e.occurred_at, e.event_id
      LIMIT 1
    ) en ON TRUE
    LEFT JOIN LATERAL (
      SELECT e.occurred_at AS on_scene_at
      FROM incident_events e
      WHERE e.incident_id = a.incident_id AND e.unit_id = a.unit_id
        AND e.kind = 'unit_on_scene'
        AND e.occurred_at >= COALESCE(en.en_route_at, a.assigned_at)
        AND (a.unassigned_at IS NULL OR e.occurred_at <= a.unassigned_at)
      ORDER BY e.occurred_at, e.event_id
      LIMIT 1
    ) sc ON TRUE
  )`;

const pct = (col, q) => `percentile_cont(${q}) WITHIN GROUP (ORDER BY ${col}) FILTER (WHERE ${col} >= 0)`;
const asNumber = (value) => (value === null || value === undefined ? null : Number(value));
const secondsBetween = (later, earlier) => {
  if (!later || !earlier) return null;
  const seconds = (new Date(later).getTime() - new Date(earlier).getTime()) / 1000;
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : null;
};
const asIso = (value) => value == null ? null : new Date(value).toISOString();
const EVENT_LABELS = {
  call_received: "Call received",
  unit_assigned: "Unit assigned",
  unit_en_route: "Unit en route",
  unit_on_scene: "Unit on scene",
  unit_transporting: "Transporting",
  unit_at_destination: "At destination",
  unit_cleared: "Unit cleared",
  unit_released: "Unit released",
  call_cancelled: "Call cancelled",
  call_closed: "Call closed",
};

router.get("/reports/response", REPORTERS, async (req, res) => {
  const requestedDays = Number.parseInt(req.query.days, 10);
  const days = [7, 30, 90, 365].includes(requestedDays) ? requestedDays : 30;
  const out = await withTenant(req.user.tenantId, async (c) => {
    const byPriority = (await c.query(`
      WITH calls AS (
        SELECT incident_id, priority, call_received_at, dispatched_at
        FROM incidents
        WHERE call_received_at >= now() - make_interval(days => $1)
          AND cancelled_at IS NULL
      ),
      ${EVENT_LEG_CTE},
      per_call AS (
        SELECT calls.incident_id, calls.priority, calls.call_received_at,
               COALESCE(calls.dispatched_at, (
                 SELECT MIN(e.occurred_at) FROM incident_events e
                 WHERE e.incident_id = calls.incident_id AND e.kind = 'unit_assigned'
               )) AS first_dispatch_at,
               (SELECT l.assigned_at FROM legs l
                WHERE l.incident_id = calls.incident_id AND l.en_route_at IS NOT NULL
                ORDER BY l.en_route_at, l.assigned_at LIMIT 1) AS turnout_assigned_at,
               (SELECT l.en_route_at FROM legs l
                WHERE l.incident_id = calls.incident_id AND l.en_route_at IS NOT NULL
                ORDER BY l.en_route_at, l.assigned_at LIMIT 1) AS first_en_route_at,
               (SELECT l.en_route_at FROM legs l
                WHERE l.incident_id = calls.incident_id AND l.on_scene_at IS NOT NULL
                ORDER BY l.on_scene_at, l.assigned_at LIMIT 1) AS arrival_en_route_at,
               (SELECT l.on_scene_at FROM legs l
                WHERE l.incident_id = calls.incident_id AND l.on_scene_at IS NOT NULL
                ORDER BY l.on_scene_at, l.assigned_at LIMIT 1) AS first_on_scene_at
        FROM calls
      ),
      intervals AS (
        SELECT priority,
               EXTRACT(EPOCH FROM first_dispatch_at - call_received_at) AS dispatch_s,
               EXTRACT(EPOCH FROM first_en_route_at - turnout_assigned_at) AS turnout_s,
               EXTRACT(EPOCH FROM first_on_scene_at - arrival_en_route_at) AS travel_s,
               EXTRACT(EPOCH FROM first_on_scene_at - call_received_at) AS response_s
        FROM per_call
      )
      SELECT priority, count(*) AS calls,
             count(response_s) FILTER (WHERE response_s >= 0) AS timed,
             ${pct("dispatch_s", 0.5)} AS dispatch_median, ${pct("dispatch_s", 0.9)} AS dispatch_p90,
             ${pct("turnout_s", 0.5)} AS turnout_median, ${pct("turnout_s", 0.9)} AS turnout_p90,
             ${pct("travel_s", 0.5)} AS travel_median, ${pct("travel_s", 0.9)} AS travel_p90,
             ${pct("response_s", 0.5)} AS response_median, ${pct("response_s", 0.9)} AS response_p90
      FROM intervals GROUP BY priority`, [days])).rows;

    const daily = (await c.query(
      `SELECT call_received_at::date AS day, count(*) AS calls FROM incidents
       WHERE call_received_at >= now() - make_interval(days => $1) AND cancelled_at IS NULL
       GROUP BY 1 ORDER BY 1`, [days])).rows;
    const cancelled = Number((await c.query(
      "SELECT count(*) AS n FROM incidents WHERE call_received_at >= now() - make_interval(days => $1) AND cancelled_at IS NOT NULL", [days]
    )).rows[0].n);
    // Small, recent call index for the timeline drill-down. Deliberately omits
    // scene address, patient/contact information, dispatch notes and chart data.
    const recentCalls = (await c.query(`
      SELECT i.incident_id, i.priority, i.incident_type, i.call_received_at,
             i.dispatched_at, i.closed_at, i.cancelled_at,
             COUNT(DISTINCT a.unit_id)::int AS units_assigned,
             (SELECT MIN(e.occurred_at) FROM incident_events e
              WHERE e.incident_id = i.incident_id AND e.kind = 'unit_on_scene') AS first_on_scene_at
      FROM incidents i
      LEFT JOIN incident_unit_assignments a ON a.incident_id = i.incident_id AND a.tenant_id = i.tenant_id
      WHERE i.call_received_at >= now() - make_interval(days => $1)
      GROUP BY i.incident_id
      ORDER BY i.call_received_at DESC
      LIMIT 25`, [days])).rows;
    return { byPriority, daily, cancelled, recentCalls };
  });
  const order = ["critical", "emergent", "urgent", "routine"];
  const recentCalls = out.recentCalls.map((row) => ({
    incidentId: row.incident_id,
    priority: row.priority,
    incidentType: row.incident_type,
    callReceivedAt: asIso(row.call_received_at),
    dispatchedAt: asIso(row.dispatched_at),
    firstOnSceneAt: asIso(row.first_on_scene_at),
    unitsAssigned: Number(row.units_assigned),
    status: row.cancelled_at ? "cancelled" : row.closed_at ? "closed" : "open",
  }));
  res.json({
    days,
    cancelled: out.cancelled,
    totalCalls: out.byPriority.reduce((n, row) => n + Number(row.calls), 0),
    byPriority: out.byPriority.sort((a, b) => order.indexOf(a.priority) - order.indexOf(b.priority)).map((row) => ({
      priority: row.priority,
      calls: Number(row.calls),
      timed: Number(row.timed),
      ...Object.fromEntries(["dispatch", "turnout", "travel", "response"].flatMap((key) => [
        [`${key}Median`, asNumber(row[`${key}_median`])],
        [`${key}P90`, asNumber(row[`${key}_p90`])],
      ])),
    })),
    daily: out.daily.map((row) => ({ day: new Date(row.day).toISOString().slice(0, 10), calls: Number(row.calls) })),
    recentCalls,
  });
});

// A report-only, tenant-scoped timeline view. It exposes operational event
// metadata only; patient fields, addresses, chart narratives and free-text notes
// are intentionally excluded from this endpoint.
router.get("/reports/calls/:id/timeline", REPORTERS, async (req, res) => {
  if (!UUID_RE.test(req.params.id)) return res.status(404).json({ error: "Call not found" });
  const report = await withTenant(req.user.tenantId, async (c) => {
    const incident = (await c.query(`
      SELECT incident_id, priority, incident_type, call_received_at, dispatched_at, closed_at, cancelled_at
      FROM incidents WHERE incident_id = $1 AND tenant_id = $2`, [req.params.id, req.user.tenantId])).rows[0];
    if (!incident) return null;

    const events = (await c.query(`
      SELECT e.event_id, e.kind, e.unit_id, v.unit_designation,
             e.occurred_at, u.display_name AS actor
      FROM incident_events e
      LEFT JOIN units un ON un.unit_id = e.unit_id AND un.tenant_id = e.tenant_id
      LEFT JOIN vehicles v ON v.vehicle_id = un.vehicle_id AND v.tenant_id = e.tenant_id
      LEFT JOIN users u ON u.user_id = e.actor_user_id AND u.tenant_id = e.tenant_id
      WHERE e.incident_id = $1 AND e.tenant_id = $2
      ORDER BY e.occurred_at, e.event_id`, [req.params.id, req.user.tenantId])).rows;

    const units = (await c.query(`
      SELECT a.assignment_id, a.unit_id, v.unit_designation,
             a.assigned_at, a.unassigned_at, en.en_route_at, sc.on_scene_at
      FROM incident_unit_assignments a
      JOIN units un ON un.unit_id = a.unit_id AND un.tenant_id = a.tenant_id
      JOIN vehicles v ON v.vehicle_id = un.vehicle_id AND v.tenant_id = a.tenant_id
      LEFT JOIN LATERAL (
        SELECT e.occurred_at AS en_route_at
        FROM incident_events e
        WHERE e.incident_id = a.incident_id AND e.unit_id = a.unit_id
          AND e.kind = 'unit_en_route' AND e.occurred_at >= a.assigned_at
          AND (a.unassigned_at IS NULL OR e.occurred_at <= a.unassigned_at)
        ORDER BY e.occurred_at, e.event_id LIMIT 1
      ) en ON TRUE
      LEFT JOIN LATERAL (
        SELECT e.occurred_at AS on_scene_at
        FROM incident_events e
        WHERE e.incident_id = a.incident_id AND e.unit_id = a.unit_id
          AND e.kind = 'unit_on_scene' AND e.occurred_at >= COALESCE(en.en_route_at, a.assigned_at)
          AND (a.unassigned_at IS NULL OR e.occurred_at <= a.unassigned_at)
        ORDER BY e.occurred_at, e.event_id LIMIT 1
      ) sc ON TRUE
      WHERE a.incident_id = $1 AND a.tenant_id = $2
      ORDER BY a.assigned_at, a.assignment_id`, [req.params.id, req.user.tenantId])).rows;

    const firstDispatchEvent = events.find((event) => event.kind === "unit_assigned")?.occurred_at || null;
    const dispatchedAt = incident.dispatched_at || firstDispatchEvent;
    const firstEnRouteLeg = units.filter((unit) => unit.en_route_at).sort((a, b) => new Date(a.en_route_at) - new Date(b.en_route_at))[0] || null;
    const firstOnSceneLeg = units.filter((unit) => unit.on_scene_at).sort((a, b) => new Date(a.on_scene_at) - new Date(b.on_scene_at))[0] || null;
    const intervals = {
      dispatchSeconds: secondsBetween(dispatchedAt, incident.call_received_at),
      turnoutSeconds: firstEnRouteLeg ? secondsBetween(firstEnRouteLeg.en_route_at, firstEnRouteLeg.assigned_at) : null,
      travelSeconds: firstOnSceneLeg ? secondsBetween(firstOnSceneLeg.on_scene_at, firstOnSceneLeg.en_route_at) : null,
      responseSeconds: firstOnSceneLeg ? secondsBetween(firstOnSceneLeg.on_scene_at, incident.call_received_at) : null,
    };
    const unitRows = units.map((unit) => ({
      unitId: unit.unit_id,
      unitDesignation: unit.unit_designation,
      assignedAt: asIso(unit.assigned_at),
      unassignedAt: asIso(unit.unassigned_at),
      enRouteAt: asIso(unit.en_route_at),
      onSceneAt: asIso(unit.on_scene_at),
      turnoutSeconds: secondsBetween(unit.en_route_at, unit.assigned_at),
      travelSeconds: secondsBetween(unit.on_scene_at, unit.en_route_at),
    }));
    const status = incident.cancelled_at ? "cancelled" : incident.closed_at ? "closed" : "open";
    return {
      incident: {
        incidentId: incident.incident_id,
        priority: incident.priority,
        incidentType: incident.incident_type,
        callReceivedAt: asIso(incident.call_received_at),
        dispatchedAt: asIso(dispatchedAt),
        closedAt: asIso(incident.closed_at),
        status,
      },
      intervals,
      units: unitRows,
      events: events.map((event) => ({
        eventId: String(event.event_id),
        kind: event.kind,
        label: EVENT_LABELS[event.kind] || event.kind.replace(/_/g, " "),
        unitId: event.unit_id,
        unitDesignation: event.unit_designation || null,
        occurredAt: asIso(event.occurred_at),
        actor: event.actor || null,
      })),
    };
  });
  if (!report) return res.status(404).json({ error: "Call not found" });
  res.json(report);
});

export default router;
