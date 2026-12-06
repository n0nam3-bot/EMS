import React, { useState, useEffect, useCallback } from "react";
import { apiRequest } from "../api.js";

const PRIORITY = {
  critical: ["Critical", "var(--ems-danger)"],
  emergent: ["Emergent", "var(--ems-warning)"],
  urgent: ["Urgent", "#B45309"],
  routine: ["Routine", "var(--ems-muted)"],
};
const RANGES = [[7, "7 days"], [30, "30 days"], [90, "90 days"], [365, "1 year"]];

export const mmss = (s) => {
  if (s === null || s === undefined || !Number.isFinite(Number(s))) return "–";
  const total = Math.max(0, Math.round(Number(s)));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

const dateTime = (value) => {
  if (!value) return "Not recorded";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unknown time" : date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
};
const dateOnly = (value) => {
  if (!value) return "Unknown date";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unknown date" : date.toLocaleDateString([], { dateStyle: "medium" });
};
const intervalRows = (intervals = {}) => [
  ["Dispatch", intervals.dispatchSeconds],
  ["Turnout", intervals.turnoutSeconds],
  ["Travel", intervals.travelSeconds],
  ["Total response", intervals.responseSeconds],
];
const statusLabel = (status) => ({ open: "Open", closed: "Closed", cancelled: "Cancelled" }[status] || "Unknown");

function MetricCard({ label, value, detail }) {
  return <div className="rounded-lg border px-3 py-3" style={{ background: "var(--ems-panel)", borderColor: "var(--ems-border)", minWidth: 0 }}>
    <div className="text-xs" style={{ color: "var(--ems-subtle)" }}>{label}</div>
    <div className="text-2xl font-semibold mt-1" style={{ color: "var(--ems-text)" }}>{value}</div>
    {detail && <div className="text-xs mt-1" style={{ color: "var(--ems-muted)" }}>{detail}</div>}
  </div>;
}

function TimelinePanel({ data, loading, error, onClose }) {
  if (loading) return <section aria-label="Call timeline" className="rounded-lg border p-4" style={{ background: "var(--ems-panel)", borderColor: "var(--ems-border)" }}><div className="text-sm" style={{ color: "var(--ems-muted)" }}>Loading call timeline…</div></section>;
  if (error) return <section aria-label="Call timeline" className="rounded-lg border p-4" style={{ background: "var(--ems-panel)", borderColor: "var(--ems-border)" }}><div className="flex justify-between gap-3"><strong>Call timeline unavailable</strong><button className="text-sm underline" onClick={onClose}>Close</button></div><p role="alert" className="text-sm mt-2" style={{ color: "var(--ems-danger)" }}>{error}</p></section>;
  if (!data) return null;
  const { incident, intervals = {}, units = [], events = [] } = data;
  return <section aria-label="Call timeline" className="rounded-xl border p-4 flex flex-col gap-4" style={{ background: "var(--ems-panel)", borderColor: "var(--ems-border)" }}>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <div className="text-xs uppercase tracking-wider" style={{ color: "var(--ems-subtle)" }}>Call timeline</div>
        <h2 className="text-lg font-semibold mt-1" style={{ color: "var(--ems-text)" }}>{incident.incidentType?.replace(/_/g, " ") || "Incident"} · {incident.incidentId.slice(0, 8).toUpperCase()}</h2>
        <div className="text-sm mt-1" style={{ color: "var(--ems-muted)" }}>{PRIORITY[incident.priority]?.[0] || incident.priority} · {statusLabel(incident.status)} · Received {dateTime(incident.callReceivedAt)}</div>
      </div>
      <button type="button" onClick={onClose} className="rounded-md border px-3 py-2 text-sm" style={{ color: "var(--ems-text)", borderColor: "var(--ems-border)", background: "var(--ems-sunken)" }}>Close timeline</button>
    </div>

    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
      {intervalRows(intervals).map(([label, seconds]) => <MetricCard key={label} label={label} value={mmss(seconds)} detail={seconds == null ? "Not enough recorded events" : `${Math.round(seconds)} seconds`} />)}
    </div>

    <div>
      <h3 className="text-sm font-semibold mb-2" style={{ color: "var(--ems-text)" }}>Responding units</h3>
      {units.length === 0 ? <p className="text-sm" style={{ color: "var(--ems-muted)" }}>No unit assignment history recorded.</p> : <div className="overflow-x-auto rounded-lg border" style={{ borderColor: "var(--ems-border)" }}>
        <table className="w-full text-sm min-w-[620px]"><thead><tr style={{ background: "var(--ems-sunken)", color: "var(--ems-subtle)" }}>
          {["Unit / vehicle", "Assigned", "En route", "On scene", "Turnout", "Travel"].map((label) => <th key={label} className="text-left px-3 py-2 font-medium">{label}</th>)}
        </tr></thead><tbody>{units.map((unit) => <tr key={unit.assignmentId} style={{ borderTop: "1px solid var(--ems-border-muted)", color: "var(--ems-text)" }}>
          <td className="px-3 py-2 font-medium">{unit.unitDesignation || "Unit"}</td><td className="px-3 py-2">{dateTime(unit.assignedAt)}</td><td className="px-3 py-2">{dateTime(unit.enRouteAt)}</td><td className="px-3 py-2">{dateTime(unit.onSceneAt)}</td><td className="px-3 py-2 font-mono">{mmss(unit.turnoutSeconds)}</td><td className="px-3 py-2 font-mono">{mmss(unit.travelSeconds)}</td>
        </tr>)}</tbody></table>
      </div>}
    </div>

    <div>
      <h3 className="text-sm font-semibold mb-3" style={{ color: "var(--ems-text)" }}>Recorded events</h3>
      {events.length === 0 ? <p className="text-sm" style={{ color: "var(--ems-muted)" }}>No timeline events have been recorded.</p> : <ol className="flex flex-col gap-0">
        {events.map((event, index) => <li key={event.eventId} className="relative flex gap-3 pb-4 last:pb-0">
          <div className="flex flex-col items-center"><span className="w-2.5 h-2.5 rounded-full mt-1.5" style={{ background: index === 0 ? "var(--ems-accent)" : "var(--ems-subtle)" }} />{index < events.length - 1 && <span className="w-px flex-1 mt-1" style={{ background: "var(--ems-border)" }} />}</div>
          <div className="min-w-0 flex-1"><div className="flex flex-wrap justify-between gap-x-3 gap-y-1"><strong className="text-sm" style={{ color: "var(--ems-text)" }}>{event.label}</strong><time className="text-xs" style={{ color: "var(--ems-muted)" }}>{dateTime(event.occurredAt)}</time></div>
            {(event.unitDesignation || event.actor) && <div className="text-xs mt-1" style={{ color: "var(--ems-subtle)" }}>{[event.unitDesignation, event.actor ? `Recorded by ${event.actor}` : null].filter(Boolean).join(" · ")}</div>}
          </div>
        </li>)}
      </ol>}
    </div>
    <p className="text-xs" style={{ color: "var(--ems-subtle)" }}>This operational timeline contains recorded dispatch events only. Missing taps are shown as missing data; intervals are not estimated.</p>
  </section>;
}

// Response-time reporting is event-based. The per-call drill-down uses the same
// immutable incident_events history and never returns patient, address, chart,
// narrative or free-text dispatch-note fields.
export default function ReportsConsole({ session }) {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [selectedCall, setSelectedCall] = useState(null);
  const [timeline, setTimeline] = useState(null);
  const [timelineLoading, setTimelineLoading] = useState(false);
  const [timelineError, setTimelineError] = useState("");
  const load = useCallback(async () => {
    setData(null);
    setSelectedCall(null);
    setTimeline(null);
    try { setData(await apiRequest(session, "GET", `/reports/response?days=${days}`)); setError(""); }
    catch (e) { setError(e.message); }
  }, [session, days]);
  useEffect(() => { load(); }, [load]);

  const openTimeline = async (incidentId) => {
    setSelectedCall(incidentId);
    setTimeline(null);
    setTimelineError("");
    setTimelineLoading(true);
    try { setTimeline(await apiRequest(session, "GET", `/reports/calls/${incidentId}/timeline`)); }
    catch (e) { setTimelineError(e.message); }
    finally { setTimelineLoading(false); }
  };
  const max = Math.max(1, ...(data?.daily || []).map((d) => d.calls));
  const th = { color: "var(--ems-subtle)", fontWeight: 500, background: "var(--ems-sunken)" };
  return (
    <div style={{ backgroundColor: "var(--ems-page)", color: "var(--ems-text)", fontFamily: "'Inter', system-ui, sans-serif", minHeight: "100vh" }} className="w-full">
      <div className="px-4 py-3 border-b" style={{ borderColor: "var(--ems-border)", background: "var(--ems-panel)" }}>
        <div className="text-xs tracking-widest uppercase" style={{ color: "var(--ems-subtle)" }}>{session.agency}</div>
        <div className="text-lg font-semibold">Reports: response times</div>
        <div className="flex gap-2 mt-3 flex-wrap" aria-label="Report date range">
          {RANGES.map(([d, l]) => <button key={d} onClick={() => setDays(d)} aria-pressed={days === d} className="text-sm px-3 py-1.5 rounded-md border" style={{ background: days === d ? "var(--ems-accent)" : "var(--ems-sunken)", color: days === d ? "var(--ems-accent-contrast)" : "var(--ems-text)", borderColor: days === d ? "var(--ems-accent-border)" : "var(--ems-border)", fontWeight: days === d ? 650 : 400 }}>{l}</button>)}
        </div>
      </div>
      <div className="p-4 flex flex-col gap-4" style={{ maxWidth: "1180px" }}>
        {error && <div role="alert" className="text-sm" style={{ color: "var(--ems-danger)" }}>{error}</div>}
        {!data && !error && <div className="text-sm" style={{ color: "var(--ems-muted)" }}>Loading reports…</div>}
        {data && <>
          <div className="flex gap-2 flex-wrap">
            {[["Calls", data.totalCalls, "Non-cancelled calls in this period"], ["Cancelled", data.cancelled, "Cancelled before completion"], ["With a timed response", data.byPriority.reduce((n, r) => n + r.timed, 0), "A recorded on-scene event"]].map(([label, value, detail]) => <MetricCard key={label} label={label} value={value} detail={detail} />)}
          </div>

          <section className="rounded-lg border overflow-x-auto" style={{ background: "var(--ems-panel)", borderColor: "var(--ems-border)" }}>
            <div className="px-3 py-3 text-sm font-semibold" style={{ color: "var(--ems-text)" }}>Response intervals by priority</div>
            <table className="w-full text-sm" style={{ minWidth: "720px", borderCollapse: "collapse" }}>
              <thead><tr>{["Priority", "Calls", "Timed", ...["Dispatch", "Turnout", "Travel", "Response"].map((label) => `${label} median / 90th`)].map((label) => <th key={label} className="text-left px-3 py-2" style={th}>{label}</th>)}</tr></thead>
              <tbody>
                {data.byPriority.length === 0 && <tr><td colSpan={7} className="px-3 py-6 text-center" style={{ color: "var(--ems-muted)" }}>No calls in this period.</td></tr>}
                {data.byPriority.map((row) => <tr key={row.priority} style={{ borderTop: "1px solid var(--ems-border-muted)" }}>
                  <td className="px-3 py-2 font-medium" style={{ color: PRIORITY[row.priority]?.[1] || "var(--ems-text)" }}>{PRIORITY[row.priority]?.[0] || row.priority}</td>
                  <td className="text-left px-3 py-2">{row.calls}</td><td className="text-left px-3 py-2">{row.timed}</td>
                  {["dispatch", "turnout", "travel", "response"].map((key) => <td key={key} className="text-left px-3 py-2 font-mono whitespace-nowrap">{mmss(row[`${key}Median`])} / {mmss(row[`${key}P90`])}</td>)}
                </tr>)}
              </tbody>
            </table>
          </section>

          <p className="text-xs" style={{ color: "var(--ems-muted)" }}><b>Dispatch</b>: call received to first unit assigned. <b>Turnout</b>: unit assigned to en route. <b>Travel</b>: en route to on scene. <b>Response</b>: call received to on scene. All intervals use recorded incident events and assignments. Missing taps remain untimed; no duration is inferred. These operational measures are not a regulatory filing.</p>

          <section className="rounded-lg border p-4" style={{ background: "var(--ems-panel)", borderColor: "var(--ems-border)" }}>
            <div className="text-xs font-semibold tracking-wide mb-3" style={{ color: "var(--ems-muted)" }}>NON-CANCELLED CALLS PER DAY</div>
            {data.daily.length === 0 ? <div className="text-sm" style={{ color: "var(--ems-muted)" }}>None.</div> : <div className="flex items-end gap-1" style={{ height: "110px", overflowX: "auto" }}>
              {data.daily.map((day) => <div key={day.day} className="flex flex-col items-center justify-end shrink-0" style={{ width: days > 90 ? "6px" : "22px", height: "100%" }} title={`${day.day}: ${day.calls}`}>
                <div style={{ width: "100%", height: `${(day.calls / max) * 85}%`, background: "var(--ems-accent)", borderRadius: "2px 2px 0 0", minHeight: "2px" }} />
                {days <= 30 && <div className="text-xs mt-1" style={{ color: "var(--ems-subtle)", fontSize: "9px" }}>{day.day.slice(8)}</div>}
              </div>)}
            </div>}
          </section>

          <section className="rounded-lg border overflow-hidden" style={{ background: "var(--ems-panel)", borderColor: "var(--ems-border)" }}>
            <div className="px-4 py-3 border-b" style={{ borderColor: "var(--ems-border)" }}>
              <h2 className="font-semibold" style={{ color: "var(--ems-text)" }}>Recent calls</h2>
              <p className="text-xs mt-1" style={{ color: "var(--ems-muted)" }}>Select a call to inspect its recorded operational timeline. Patient and scene details are not shown here.</p>
            </div>
            {data.recentCalls?.length ? <div className="divide-y" style={{ borderColor: "var(--ems-border-muted)" }}>
              {data.recentCalls.map((call) => <div key={call.incidentId} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3" style={{ borderColor: "var(--ems-border-muted)" }}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><strong className="text-sm" style={{ color: "var(--ems-text)" }}>{call.incidentType?.replace(/_/g, " ") || "Incident"}</strong><span className="text-xs rounded-full px-2 py-0.5" style={{ color: PRIORITY[call.priority]?.[1] || "var(--ems-muted)", background: "var(--ems-sunken)" }}>{PRIORITY[call.priority]?.[0] || call.priority}</span><span className="text-xs" style={{ color: "var(--ems-subtle)" }}>{statusLabel(call.status)}</span></div>
                  <div className="text-xs mt-1" style={{ color: "var(--ems-muted)" }}>{dateOnly(call.callReceivedAt)} · {dateTime(call.callReceivedAt)} · {call.unitsAssigned} unit{call.unitsAssigned === 1 ? "" : "s"} assigned{call.firstOnSceneAt ? ` · On scene ${dateTime(call.firstOnSceneAt)}` : " · No on-scene event recorded"}</div>
                  <div className="text-xs mt-1 font-mono" style={{ color: "var(--ems-subtle)" }}>Call {call.incidentId.slice(0, 8).toUpperCase()}</div>
                </div>
                <button type="button" onClick={() => openTimeline(call.incidentId)} aria-expanded={selectedCall === call.incidentId} className="rounded-md border px-3 py-2 text-sm shrink-0" style={{ color: "var(--ems-text)", borderColor: selectedCall === call.incidentId ? "var(--ems-accent-border)" : "var(--ems-border)", background: selectedCall === call.incidentId ? "var(--ems-row-selected)" : "var(--ems-sunken)" }}>View timeline</button>
              </div>)}
            </div> : <div className="px-4 py-6 text-sm" style={{ color: "var(--ems-muted)" }}>No calls in this period.</div>}
          </section>
          {selectedCall && <TimelinePanel data={timeline} loading={timelineLoading} error={timelineError} onClose={() => { setSelectedCall(null); setTimeline(null); setTimelineError(""); }} />}
        </>}
      </div>
    </div>
  );
}
