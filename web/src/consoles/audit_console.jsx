import React, { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api.js";

const PAGE_SIZE = 100;

function shortId(value) {
  if (!value) return "—";
  const text = String(value);
  return text.length > 16 ? `${text.slice(0, 8)}…${text.slice(-6)}` : text;
}

function dateTime(value) {
  if (!value) return "Unknown time";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Unknown time"
    : date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}

// Audit detail is intentionally summarized from known metadata keys. The log
// records changed column names and access metadata, never before/after values.
// Keep the UI allowlist small so a future detail payload cannot accidentally
// turn this screen into a second copy of clinical or free-text records.
function detailSummary(detail) {
  if (!detail || typeof detail !== "object" || Array.isArray(detail)) return "No additional metadata";
  const parts = [];
  if (Array.isArray(detail.changed) && detail.changed.length) {
    const columns = detail.changed.filter((name) => typeof name === "string").slice(0, 12);
    if (columns.length) parts.push(`Changed columns: ${columns.join(", ")}`);
  }
  if (detail.via === "mutual_aid") parts.push("Accessed through mutual aid");
  if (detail.list === true) parts.push("List access");
  if (typeof detail.as === "string") parts.push(`Access level: ${detail.as.slice(0, 32)}`);
  if (detail.verify === true) parts.push("Integrity verification requested");
  if (typeof detail.method === "string" || typeof detail.path === "string") {
    const method = typeof detail.method === "string" ? detail.method.slice(0, 12) : "Request";
    // Original request URLs may contain query values (including search terms).
    // Keep only the route path; never render a query string in the audit UI.
    const path = typeof detail.path === "string" ? detail.path.split(/[?#]/, 1)[0].slice(0, 90) : "";
    parts.push([method, path].filter(Boolean).join(" "));
  }
  if (typeof detail.reason === "string") parts.push(`Reason: ${detail.reason.slice(0, 100)}`);
  if (detail.filters && typeof detail.filters === "object") {
    const active = Object.entries(detail.filters).filter(([, value]) => value !== null && value !== undefined && value !== "").map(([key]) => key);
    if (active.length) parts.push(`Filters: ${active.join(", ")}`);
  }
  return parts.length ? parts.join(" · ") : "Recorded metadata";
}

function queryPath(filters, before = null) {
  const params = new URLSearchParams({ limit: String(PAGE_SIZE) });
  for (const [key, value] of Object.entries(filters)) {
    const trimmed = String(value || "").trim();
    if (trimmed) params.set(key, trimmed);
  }
  if (before) params.set("before", String(before));
  return `/audit?${params.toString()}`;
}

function ActionBadge({ action }) {
  const tone = action === "delete" || action === "denied"
    ? ["var(--ems-danger)", "var(--ems-danger-bg)"]
    : action === "insert" || action === "verify"
      ? ["var(--ems-success)", "var(--ems-success-bg)"]
      : action === "update" || action === "view"
        ? ["var(--ems-accent)", "var(--ems-accent-soft)"]
        : ["var(--ems-muted)", "var(--ems-sunken)"];
  return <span className="inline-flex rounded-md border px-2 py-1 text-xs font-semibold" style={{ color: tone[0], background: tone[1], borderColor: "var(--ems-border)" }}>{String(action || "unknown").toUpperCase()}</span>;
}

function IntegrityPanel({ result, loading, error, onVerify }) {
  return <section className="rounded-xl border p-3 sm:p-4 flex flex-col gap-3" style={{ background: "var(--ems-panel)", borderColor: "var(--ems-border)" }} aria-label="Audit integrity">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="font-semibold" style={{ color: "var(--ems-text)" }}>Audit-chain integrity</h2>
        <p className="text-xs mt-1" style={{ color: "var(--ems-muted)" }}>Verification checks this agency's own hash chain. Reads of the audit log and verification requests are themselves recorded.</p>
      </div>
      <button type="button" onClick={onVerify} disabled={loading} className="rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-60" style={{ background: "var(--ems-sunken)", borderColor: "var(--ems-border)", color: "var(--ems-text)" }}>
        {loading ? "Verifying…" : "Verify chain"}
      </button>
    </div>
    {error && <p role="alert" className="text-sm" style={{ color: "var(--ems-danger)" }}>{error}</p>}
    {result && <div role="status" className="rounded-lg border p-3" style={{ borderColor: result.ok ? "var(--ems-success-border)" : "var(--ems-danger-border)", background: result.ok ? "var(--ems-success-bg)" : "var(--ems-danger-bg)" }}>
      <div className="font-semibold text-sm" style={{ color: result.ok ? "var(--ems-success)" : "var(--ems-danger)" }}>
        {result.ok ? "Integrity check passed" : "Integrity problems detected"}
      </div>
      <div className="text-sm mt-1" style={{ color: "var(--ems-text)" }}>{Number(result.entriesChecked || 0).toLocaleString()} entries checked</div>
      {!result.ok && <ul className="mt-2 text-xs flex flex-col gap-1" style={{ color: "var(--ems-text)" }}>
        {(result.problems || []).slice(0, 50).map((problem) => <li key={problem.audit_id}>Entry {problem.audit_id}: {problem.problem}</li>)}
      </ul>}
    </div>}
  </section>;
}

export default function AuditConsole({ session }) {
  const [draftFilters, setDraftFilters] = useState({ tableName: "", action: "", actorUserId: "", recordId: "" });
  const [filters, setFilters] = useState({ tableName: "", action: "", actorUserId: "", recordId: "" });
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [moreLoading, setMoreLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasMore, setHasMore] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyError, setVerifyError] = useState("");

  const load = useCallback(async (before = null, append = false) => {
    if (append) setMoreLoading(true);
    else { setLoading(true); setError(""); }
    try {
      const rows = await apiRequest(session, "GET", queryPath(filters, before));
      const safeRows = Array.isArray(rows) ? rows : [];
      setEntries((current) => append ? [...current, ...safeRows] : safeRows);
      setHasMore(safeRows.length === PAGE_SIZE);
      if (!append) setError("");
    } catch (err) {
      if (append) setError(err.message || "Could not load older audit entries.");
      else { setEntries([]); setHasMore(false); setError(err.message || "Could not load the audit log."); }
    } finally {
      setLoading(false);
      setMoreLoading(false);
    }
  }, [session, filters]);

  useEffect(() => { load(); }, [load]);

  const verify = async () => {
    setVerifyLoading(true);
    setVerifyError("");
    try {
      setVerifyResult(await apiRequest(session, "GET", "/audit/verify"));
    } catch (err) {
      setVerifyError(err.message || "Could not verify the audit chain.");
    } finally {
      setVerifyLoading(false);
    }
  };

  const applyFilters = (event) => {
    event.preventDefault();
    setFilters({ ...draftFilters });
  };

  const clearFilters = () => {
    const empty = { tableName: "", action: "", actorUserId: "", recordId: "" };
    setDraftFilters(empty);
    setFilters(empty);
  };

  const loadOlder = () => {
    if (!entries.length || moreLoading) return;
    load(entries[entries.length - 1].audit_id, true);
  };

  return <main className="min-h-screen w-full p-3 sm:p-4 flex flex-col gap-4" style={{ background: "var(--ems-page)", color: "var(--ems-text)" }}>
    <header className="flex flex-wrap items-start justify-between gap-3 rounded-xl border p-4" style={{ background: "var(--ems-panel)", borderColor: "var(--ems-border)" }}>
      <div>
        <div className="text-xs uppercase tracking-widest" style={{ color: "var(--ems-subtle)" }}>Compliance & oversight</div>
        <h1 className="text-xl font-semibold mt-1">Audit trail</h1>
        <p className="text-sm mt-1" style={{ color: "var(--ems-muted)" }}>{session.agency || "Agency"} · Recorded access and changes</p>
      </div>
      <span className="rounded-full border px-3 py-1.5 text-xs font-semibold" style={{ color: "var(--ems-accent)", background: "var(--ems-accent-soft)", borderColor: "var(--ems-accent-border)" }}>Read-only review</span>
    </header>

    <div className="rounded-lg border px-3 py-2.5 text-xs" style={{ color: "var(--ems-muted)", background: "var(--ems-info-bg)", borderColor: "var(--ems-border)" }}>
      Audit entries are append-only evidence. Opening or filtering this screen creates its own access record. The detail shown here is limited to audit metadata and changed column names; it does not display before/after values or clinical record contents.
    </div>

    <IntegrityPanel result={verifyResult} loading={verifyLoading} error={verifyError} onVerify={verify} />

    <section className="rounded-xl border p-3 sm:p-4 flex flex-col gap-3" style={{ background: "var(--ems-panel)", borderColor: "var(--ems-border)" }}>
      <div>
        <h2 className="font-semibold">Find audit entries</h2>
        <p className="text-xs mt-1" style={{ color: "var(--ems-muted)" }}>Filters are optional. UUID filters must be complete valid IDs.</p>
      </div>
      <form onSubmit={applyFilters} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <label className="flex flex-col gap-1 text-xs" style={{ color: "var(--ems-subtle)" }}>Table name
          <input aria-label="Table name" value={draftFilters.tableName} onChange={(e) => setDraftFilters((v) => ({ ...v, tableName: e.target.value }))} placeholder="e.g. incidents" className="rounded-md border px-3 py-2 text-sm" style={{ background: "var(--ems-sunken)", color: "var(--ems-text)", borderColor: "var(--ems-border)" }}/>
        </label>
        <label className="flex flex-col gap-1 text-xs" style={{ color: "var(--ems-subtle)" }}>Action
          <select aria-label="Action" value={draftFilters.action} onChange={(e) => setDraftFilters((v) => ({ ...v, action: e.target.value }))} className="rounded-md border px-3 py-2 text-sm" style={{ background: "var(--ems-sunken)", color: "var(--ems-text)", borderColor: "var(--ems-border)" }}>
            <option value="">All actions</option>
            {[["insert", "Insert"], ["update", "Update"], ["delete", "Delete"], ["view", "View"], ["denied", "Denied"], ["override", "Override"]].map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs" style={{ color: "var(--ems-subtle)" }}>Actor user ID
          <input aria-label="Actor user ID" value={draftFilters.actorUserId} onChange={(e) => setDraftFilters((v) => ({ ...v, actorUserId: e.target.value }))} placeholder="Full user UUID" className="rounded-md border px-3 py-2 text-sm" style={{ background: "var(--ems-sunken)", color: "var(--ems-text)", borderColor: "var(--ems-border)" }}/>
        </label>
        <label className="flex flex-col gap-1 text-xs" style={{ color: "var(--ems-subtle)" }}>Record ID
          <input aria-label="Record ID" value={draftFilters.recordId} onChange={(e) => setDraftFilters((v) => ({ ...v, recordId: e.target.value }))} placeholder="Full record UUID" className="rounded-md border px-3 py-2 text-sm" style={{ background: "var(--ems-sunken)", color: "var(--ems-text)", borderColor: "var(--ems-border)" }}/>
        </label>
        <div className="sm:col-span-2 xl:col-span-4 flex flex-wrap gap-2">
          <button type="submit" className="rounded-md px-3 py-2 text-sm font-semibold" style={{ background: "var(--ems-accent)", color: "var(--ems-accent-contrast)" }}>Apply filters</button>
          <button type="button" onClick={clearFilters} className="rounded-md border px-3 py-2 text-sm" style={{ background: "var(--ems-sunken)", color: "var(--ems-text)", borderColor: "var(--ems-border)" }}>Clear filters</button>
        </div>
      </form>
    </section>

    <section className="rounded-xl border overflow-hidden" style={{ background: "var(--ems-panel)", borderColor: "var(--ems-border)" }} aria-label="Audit entries">
      <div className="px-3 sm:px-4 py-3 border-b flex flex-wrap items-center justify-between gap-2" style={{ borderColor: "var(--ems-border)" }}>
        <div><h2 className="font-semibold">Recorded activity</h2><p className="text-xs mt-0.5" style={{ color: "var(--ems-muted)" }}>{entries.length.toLocaleString()} entries loaded · newest first</p></div>
        <button type="button" onClick={() => load()} disabled={loading} className="rounded-md border px-3 py-2 text-xs" style={{ background: "var(--ems-sunken)", color: "var(--ems-text)", borderColor: "var(--ems-border)" }}>Refresh</button>
      </div>
      {error && <p role="alert" className="px-4 py-3 text-sm" style={{ color: "var(--ems-danger)" }}>{error}</p>}
      {loading && <p className="px-4 py-5 text-sm" style={{ color: "var(--ems-muted)" }}>Loading audit entries…</p>}
      {!loading && !error && entries.length === 0 && <p className="px-4 py-6 text-sm" style={{ color: "var(--ems-muted)" }}>No audit entries match these filters.</p>}
      {!loading && entries.length > 0 && <div className="overflow-x-auto">
        <table className="w-full text-sm" style={{ minWidth: "900px", borderCollapse: "collapse" }}>
          <thead><tr style={{ background: "var(--ems-sunken)", color: "var(--ems-subtle)" }}>
            { ["Time", "Action", "Table", "Actor", "Record", "Details", "Hash"].map((label) => <th key={label} scope="col" className="px-3 py-2.5 text-left text-xs font-semibold whitespace-nowrap">{label}</th>) }
          </tr></thead>
          <tbody>{entries.map((entry) => <tr key={entry.audit_id} style={{ borderTop: "1px solid var(--ems-border-muted)", color: "var(--ems-text)" }}>
            <td className="px-3 py-3 whitespace-nowrap text-xs">{dateTime(entry.occurred_at)}</td>
            <td className="px-3 py-3"><ActionBadge action={entry.action}/></td>
            <td className="px-3 py-3 font-mono text-xs">{entry.table_name || "—"}</td>
            <td className="px-3 py-3 font-mono text-xs" title={entry.actor_user_id || "Unattributed"}>{shortId(entry.actor_user_id) === "—" ? "System" : shortId(entry.actor_user_id)}</td>
            <td className="px-3 py-3 font-mono text-xs" title={entry.record_id || "No record ID"}>{shortId(entry.record_id)}</td>
            <td className="px-3 py-3 text-xs" style={{ color: "var(--ems-muted)", maxWidth: "360px" }}>{detailSummary(entry.detail)}</td>
            <td className="px-3 py-3 font-mono text-xs" title={entry.row_hash || "No row hash"}>{shortId(entry.row_hash)}</td>
          </tr>)}</tbody>
        </table>
      </div>}
      {hasMore && !loading && <div className="p-3 border-t flex justify-center" style={{ borderColor: "var(--ems-border)" }}>
        <button type="button" onClick={loadOlder} disabled={moreLoading} className="rounded-md border px-4 py-2 text-sm" style={{ background: "var(--ems-sunken)", color: "var(--ems-text)", borderColor: "var(--ems-border)" }}>{moreLoading ? "Loading…" : "Load older entries"}</button>
      </div>}
    </section>
  </main>;
}

export { detailSummary, queryPath };
