import React, { useState, useEffect, useCallback, useMemo } from "react";
import { apiRequest } from "../api.js";

const HAIRLINE = "var(--ems-border, #232C3A)", PANEL = "var(--ems-panel, #131A24)", VOID = "var(--ems-page, #0A0E13)", SUNKEN = "var(--ems-sunken, #0D131B)";
const TEXT_PRIMARY = "var(--ems-text, #E7ECF2)", TEXT_SECONDARY = "var(--ems-muted, #A9B6C6)", TEXT_FAINT = "var(--ems-subtle, #8795AB)";
const GREEN = "var(--ems-success, #34D399)", RED = "var(--ems-danger, #F0554A)", AMBER = "var(--ems-warning, #F5934A)", BLUE = "var(--ems-accent, #4EA1F0)";
const LEVEL = { mvo: "MVO", emt: "EMT", aemt: "AEMT", paramedic: "Paramedic" };
const LEVEL_COLOR = { mvo: TEXT_SECONDARY, emt: BLUE, aemt: "var(--ems-level-aemt, #0369A1)", paramedic: GREEN };
const field = { backgroundColor: SUNKEN, border: `1px solid ${HAIRLINE}`, color: TEXT_PRIMARY };
const btn = { backgroundColor: SUNKEN, border: `1px solid ${HAIRLINE}`, color: TEXT_SECONDARY };
const btnGreen = { backgroundColor: "var(--ems-success-bg, #1E3A2E)", border: "1px solid var(--ems-success-border, #2E5943)", color: GREEN };
const Labeled = ({ label, children }) => <label className="flex flex-col gap-1 min-w-0"><span className="text-xs" style={{ color: TEXT_SECONDARY }}>{label}</span>{children}</label>;

// ---- dates, in the browser's own time zone --------------------------------------------------
export const startOfWeek = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };   // Monday
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const hhmm = (d) => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const dateInput = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const atTime = (dateStr, timeStr) => { const [y, m, d] = dateStr.split("-").map(Number); const [h, mi] = timeStr.split(":").map(Number); return new Date(y, m - 1, d, h, mi, 0, 0); };
const dayLabel = (d) => d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
const when = (iso) => new Date(iso).toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export default function ScheduleConsole({ session }) {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [shifts, setShifts] = useState(null);
  const [units, setUnits] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState(null);          // add / edit panel: { shift?, ...fields } or null
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);

  const load = useCallback(async () => {
    try {
      const [s, u] = await Promise.all([
        apiRequest(session, "GET", `/schedule?from=${encodeURIComponent(weekStart.toISOString())}&to=${encodeURIComponent(addDays(weekStart, 7).toISOString())}`),
        apiRequest(session, "GET", "/units"),
      ]);
      setShifts(s); setUnits(u); setError("");
    } catch (e) { setError(e.message); }
  }, [session, weekStart]);
  useEffect(() => { load(); }, [load]);

  const rows = [...units.map((u) => ({ id: u.unit_id, label: u.unit_designation, sub: u.capability_level })), { id: null, label: "No unit yet", sub: "on duty, not assigned" }];
  const cellShifts = (unitId, day) => (shifts || []).filter((s) => (s.unit_id || null) === unitId && sameDay(new Date(s.starts_at), day));
  const today = new Date();
  const openAdd = (unitId, day) => setForm({ crewMemberId: "", personName: "", canDrive: false, unitId: unitId || "", seatRole: "", date: dateInput(day), time: "07:00", hours: 12, repeat: 1, notes: "" });
  const openEdit = (s) => setForm({ shift: s, crewMemberId: s.crew_member_id, personName: s.name, canDrive: Boolean(s.can_drive), unitId: s.unit_id || "", seatRole: s.seat_role || "", date: dateInput(new Date(s.starts_at)), time: hhmm(new Date(s.starts_at)), hours: Math.round((new Date(s.ends_at) - new Date(s.starts_at)) / 3600000), repeat: 1, notes: s.notes || "" });

  return (
    <div style={{ backgroundColor: VOID, color: TEXT_PRIMARY, fontFamily: "'Inter', system-ui, sans-serif" }} className="min-h-screen w-full">
      <style>{`* { box-sizing: border-box; } button, input, select, textarea { font-family: inherit; }`}</style>
      <div className="px-4 py-3 border-b flex items-center justify-between gap-3 flex-wrap" style={{ borderColor: HAIRLINE }}>
        <div>
          <div className="text-xs tracking-widest uppercase" style={{ color: TEXT_FAINT }}>{session.agency}</div>
          <div className="text-lg font-semibold">Schedule</div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={() => setWeekStart(addDays(weekStart, -7))} className="text-sm px-3 py-1.5 rounded" style={btn} aria-label="Previous week">←</button>
          <button onClick={() => setWeekStart(startOfWeek(new Date()))} className="text-sm px-3 py-1.5 rounded" style={btn}>This week</button>
          <button onClick={() => setWeekStart(addDays(weekStart, 7))} className="text-sm px-3 py-1.5 rounded" style={btn} aria-label="Next week">→</button>
          <span className="text-sm" style={{ color: TEXT_SECONDARY }}>{dayLabel(days[0])} – {dayLabel(days[6])}</span>
          <button onClick={() => openAdd(null, today)} className="text-sm px-3 py-1.5 rounded" style={btnGreen}>+ Add shift</button>
        </div>
      </div>

      <div className="p-4 flex flex-col gap-3">
        {error && <div className="text-sm px-3 py-2 rounded-md" style={{ color: RED, backgroundColor: "var(--ems-danger-soft, rgba(240,85,74,0.1))", border: "1px solid var(--ems-danger-border, #593434)" }}>{error}</div>}
        {notice && <div className="text-sm px-3 py-2 rounded-md" style={{ color: GREEN, backgroundColor: "var(--ems-success-soft, rgba(52,211,153,0.08))", border: "1px solid var(--ems-success-border, #2E5943)" }}>{notice}</div>}
        {form && <ShiftForm key={form.shift?.shift_id || "new"} session={session} units={units} initial={form} onClose={() => setForm(null)} onSaved={(msg) => { setForm(null); setNotice(msg); load(); }} />}

        <div className="rounded-lg border overflow-x-auto" style={{ borderColor: HAIRLINE, backgroundColor: PANEL }}>
          <div style={{ minWidth: "860px" }}>
            <div className="grid" style={{ gridTemplateColumns: "150px repeat(7, minmax(0, 1fr))" }}>
              <div className="px-3 py-2 text-xs" style={{ color: TEXT_FAINT, borderBottom: `1px solid ${HAIRLINE}` }}>Unit</div>
              {days.map((d) => <div key={d.toISOString()} className="px-2 py-2 text-xs text-center" style={{ color: sameDay(d, today) ? BLUE : TEXT_SECONDARY, fontWeight: sameDay(d, today) ? 600 : 400, borderBottom: `1px solid ${HAIRLINE}`, borderLeft: `1px solid var(--ems-border-muted, #1B2330)` }}>{dayLabel(d)}</div>)}
              {shifts === null && !error && <div className="px-3 py-4 text-sm col-span-8" style={{ color: TEXT_FAINT }}>Loading…</div>}
              {shifts !== null && rows.map((r) => (
                <React.Fragment key={r.id || "none"}>
                  <div className="px-3 py-2 text-sm" style={{ borderBottom: `1px solid var(--ems-border-muted, #1B2330)` }}>
                    <div className="font-medium truncate">{r.label}</div><div className="text-xs" style={{ color: TEXT_FAINT }}>{r.sub}</div>
                  </div>
                  {days.map((d) => (
                    <div key={d.toISOString() + r.id} className="p-1 flex flex-col gap-1 group" style={{ borderBottom: `1px solid var(--ems-border-muted, #1B2330)`, borderLeft: `1px solid var(--ems-border-muted, #1B2330)`, minHeight: "56px", backgroundColor: sameDay(d, today) ? "var(--ems-calendar-today, rgba(78,161,240,0.04))" : undefined }}>
                      {cellShifts(r.id, d).map((s) => {
                        const st = new Date(s.starts_at), en = new Date(s.ends_at);
                        return (
                          <button key={s.shift_id} onClick={() => openEdit(s)} className="text-left rounded px-1.5 py-1" style={{ backgroundColor: SUNKEN, border: `1px solid ${HAIRLINE}`, borderLeft: `3px solid ${LEVEL_COLOR[s.field_level] || HAIRLINE}` }}>
                            <div className="text-xs font-medium truncate">{s.name}{s.seat_role === "driver" ? " (D)" : ""}</div>
                            <div className="text-xs" style={{ color: TEXT_FAINT }}>{hhmm(st)}–{hhmm(en)}{!sameDay(st, en) ? " +1" : ""}</div>
                          </button>
                        );
                      })}
                      <button onClick={() => openAdd(r.id, d)} aria-label={`Add a shift on ${r.label}, ${dayLabel(d)}`} className="text-xs rounded opacity-0 group-hover:opacity-100 focus:opacity-100" style={{ color: TEXT_FAINT, border: `1px dashed ${HAIRLINE}` }}>+</button>
                    </div>
                  ))}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
        <div className="text-xs" style={{ color: TEXT_FAINT }}>Times are in this device's time zone. Anyone with a shift covering the current time shows as on duty on OPS, where "Crew units as scheduled" puts them on their units.</div>
      </div>
    </div>
  );
}

function ShiftForm({ session, units, initial, onClose, onSaved }) {
  const editing = Boolean(initial.shift);
  const [f, setF] = useState(initial);
  const [q, setQ] = useState("");
  const [people, setPeople] = useState([]);
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (p) => setF({ ...f, ...p });

  useEffect(() => {
    if (editing || q.trim().length < 1) { setPeople([]); return; }
    const t = setTimeout(() => apiRequest(session, "GET", `/ops/roster?q=${encodeURIComponent(q.trim())}`).then(setPeople).catch(() => setPeople([])), 200);
    return () => clearTimeout(t);
  }, [q, editing, session]);

  async function save() {
    setBusy(true); setError(""); setConflict(null);
    try {
      const start = atTime(f.date, f.time);
      const end = new Date(start.getTime() + f.hours * 3600000);
      if (editing) {
        await apiRequest(session, "PATCH", `/schedule/${initial.shift.shift_id}`, { startsAt: start.toISOString(), endsAt: end.toISOString(), unitId: f.unitId || null, seatRole: f.seatRole || null, notes: f.notes });
        onSaved("Shift saved.");
      } else {
        // each day is built on the calendar, so a daylight-saving change keeps the same clock time
        const occurrences = Array.from({ length: Math.min(Math.max(Number(f.repeat) || 1, 1), 14) }, (_, i) => {
          const s = addDays(start, i);
          return { startsAt: s.toISOString(), endsAt: new Date(s.getTime() + f.hours * 3600000).toISOString() };
        });
        const r = await apiRequest(session, "POST", "/schedule", { crewMemberId: f.crewMemberId, unitId: f.unitId || null, seatRole: f.seatRole || null, notes: f.notes, occurrences });
        onSaved(r.created > 1 ? `${r.created} shifts added.` : "Shift added.");
      }
    } catch (e) {
      setError(e.message); setConflict(e.conflict || null);
    } finally { setBusy(false); }
  }
  async function remove() {
    setBusy(true);
    try { await apiRequest(session, "DELETE", `/schedule/${initial.shift.shift_id}`); onSaved("Shift removed."); } catch (e) { setError(e.message); setBusy(false); }
  }

  return (
    <div className="rounded-lg border p-4 flex flex-col gap-3" style={{ backgroundColor: PANEL, borderColor: BLUE }}>
      <div className="flex items-center justify-between"><div className="text-sm font-semibold">{editing ? `Edit shift: ${f.personName}` : "Add a shift"}</div><button onClick={onClose} className="text-xs px-2 py-1 rounded" style={btn}>Close</button></div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {!editing && (
          <div className="sm:col-span-3">
            <Labeled label="Person (type a name or employee #)">
              <input value={f.crewMemberId ? f.personName : q} onChange={(e) => { setQ(e.target.value); set({ crewMemberId: "", personName: "" }); }} placeholder="Search field staff…" className="text-sm rounded px-2 py-2" style={field} />
            </Labeled>
            {!f.crewMemberId && people.length > 0 && (
              <div className="rounded border mt-1 overflow-hidden" style={{ borderColor: HAIRLINE }}>
                {people.slice(0, 8).map((p) => (
                  <button key={p.crew_member_id} onClick={() => { set({ crewMemberId: p.crew_member_id, personName: p.name, canDrive: Boolean(p.can_drive), seatRole: f.seatRole === "driver" && !p.can_drive ? "non_driver" : f.seatRole }); setPeople([]); }} className="w-full flex justify-between text-left text-sm px-2 py-2 border-b" style={{ borderColor: "var(--ems-border-muted, #1B2330)", backgroundColor: PANEL }}>
                    <span>{p.name}</span><span className="text-xs" style={{ color: LEVEL_COLOR[p.field_level] }}>{LEVEL[p.field_level]} · {p.can_drive ? "Driver eligible" : "Not driver eligible"}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <Labeled label="Unit"><select value={f.unitId} onChange={(e) => set({ unitId: e.target.value })} className="text-sm rounded px-2 py-2" style={field}><option value="">No unit yet</option>{units.map((u) => <option key={u.unit_id} value={u.unit_id}>{u.unit_designation} ({u.capability_level})</option>)}</select></Labeled>
        <Labeled label="Seat"><select value={f.seatRole} onChange={(e) => set({ seatRole: e.target.value })} className="text-sm rounded px-2 py-2" style={field}><option value="">Automatic</option><option value="driver" disabled={!f.canDrive}>Driver{!f.canDrive ? " (not eligible)" : ""}</option><option value="non_driver">Non-driver</option></select></Labeled>
        <Labeled label="Notes"><input value={f.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="optional" className="text-sm rounded px-2 py-2" style={field} /></Labeled>
        <Labeled label="Starts on"><input type="date" value={f.date} onChange={(e) => set({ date: e.target.value })} className="ems-schedule-date-time text-sm rounded px-2 py-2" style={field} /></Labeled>
        <Labeled label="At"><input type="time" value={f.time} onChange={(e) => set({ time: e.target.value })} className="ems-schedule-date-time text-sm rounded px-2 py-2" style={field} /></Labeled>
        <Labeled label="Length"><select value={f.hours} onChange={(e) => set({ hours: Number(e.target.value) })} className="text-sm rounded px-2 py-2" style={field}>{[4, 6, 8, 10, 12, 16, 24].map((h) => <option key={h} value={h}>{h} hours</option>)}</select></Labeled>
        {!editing && <Labeled label="Repeat for (days in a row)"><input type="number" min="1" max="14" value={f.repeat} onChange={(e) => set({ repeat: e.target.value })} className="text-sm rounded px-2 py-2" style={field} /></Labeled>}
      </div>
      {error && <div className="text-sm" style={{ color: RED }}>{error}{conflict ? ` (existing shift: ${when(conflict.startsAt)} to ${when(conflict.endsAt)})` : ""}</div>}
      <div className="flex gap-2 flex-wrap">
        <button disabled={busy || (!editing && !f.crewMemberId)} onClick={save} className="text-sm px-4 py-2 rounded" style={{ ...btnGreen, opacity: busy || (!editing && !f.crewMemberId) ? 0.5 : 1 }}>{busy ? "Saving…" : editing ? "Save shift" : "Add shift"}</button>
        {editing && <button disabled={busy} onClick={remove} className="text-sm px-4 py-2 rounded" style={{ ...btn, color: RED }}>Delete shift</button>}
      </div>
    </div>
  );
}
