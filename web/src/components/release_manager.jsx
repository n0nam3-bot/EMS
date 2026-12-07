import React, { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api.js";

const PANEL = "var(--ems-panel, #131A24)";
const BORDER = "var(--ems-border, #283545)";
const TEXT = "var(--ems-text, #E7ECF2)";
const MUTED = "var(--ems-muted, #A9B6C6)";
const GREEN = "var(--ems-success, #34D399)";
const AMBER = "var(--ems-warning, #FBBF24)";
const RED = "var(--ems-danger, #FCA5A5)";
const FIELD = { width: "100%", minHeight: 42, border: `1px solid ${BORDER}`, borderRadius: 7, padding: "9px 10px", background: "var(--ems-sunken, #0D131B)", color: TEXT, fontSize: 13 };
const BUTTON = { border: `1px solid ${BORDER}`, borderRadius: 7, padding: "9px 12px", background: "var(--ems-sunken, #0D131B)", color: TEXT, cursor: "pointer", fontSize: 13 };
const DISABLED_BUTTON = { ...BUTTON, opacity: 0.5, cursor: "not-allowed" };
const SETUP_GUIDE = "https://github.com/n0nam3-bot/EMS/blob/main/releases/EMS-0010/RELEASE-MANAGER-SETUP.md";

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
}

export default function ReleaseManager({ session }) {
  const [catalog, setCatalog] = useState(null);
  const [selectedRelease, setSelectedRelease] = useState("");
  const [target, setTarget] = useState("shared");
  const [loading, setLoading] = useState(true);
  const [queueing, setQueueing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);
  const [confirming, setConfirming] = useState(false);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest(session, "GET", "/platform/releases");
      if (!result || result.deploymentScope !== "shared" || !result.current || !Array.isArray(result.releases)) {
        throw new Error("The server returned an invalid release catalog.");
      }
      setCatalog(result);
      const next = result.releases.find((item) => item.deployable && item.releaseSequence > result.current.releaseSequence);
      setSelectedRelease((previous) => result.releases.some((item) => item.releaseId === previous && item.deployable && item.releaseSequence > result.current.releaseSequence) ? previous : (next?.releaseId || ""));
    } catch (err) {
      setCatalog(null);
      setError(err.message || "The published release catalog could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => { loadCatalog(); }, [loadCatalog]);

  const available = useMemo(() => (catalog?.releases || []).filter((release) => release.deployable && release.releaseSequence > (catalog?.current?.releaseSequence ?? 0)), [catalog]);
  const selected = available.find((release) => release.releaseId === selectedRelease) || null;

  async function queueDeployment() {
    if (!selected || target !== "shared" || queueing) return;
    setQueueing(true);
    setError("");
    setNotice(null);
    try {
      const result = await apiRequest(session, "POST", "/platform/releases/deploy", { releaseId: selected.releaseId, target: "shared" });
      setNotice(result);
      setConfirming(false);
    } catch (err) {
      setError(err.message || "The deployment could not be queued.");
    } finally {
      setQueueing(false);
    }
  }

  return (
    <section aria-labelledby="release-manager-title" style={{ background: PANEL, color: TEXT, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 16, maxWidth: 860, margin: "16px 16px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
        <div>
          <div style={{ color: MUTED, fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase" }}>Platform operations</div>
          <h2 id="release-manager-title" style={{ margin: "4px 0 5px", fontWeight: 700, fontSize: 17 }}>Release Manager</h2>
          <p style={{ color: MUTED, fontSize: 12, lineHeight: 1.5, margin: 0 }}>Select a validated EMS release and queue a controlled production deployment.</p>
        </div>
        <button type="button" onClick={loadCatalog} disabled={loading || queueing} style={loading ? DISABLED_BUTTON : BUTTON}>Refresh releases</button>
      </div>

      <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 230px), 1fr))", gap: 12 }}>
        <div style={{ border: `1px solid ${BORDER}`, borderRadius: 8, padding: 12 }}>
          <div style={{ color: MUTED, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em" }}>Currently deployed</div>
          <strong style={{ display: "block", fontSize: 23, color: GREEN, marginTop: 3 }}>{catalog?.current?.releaseId || "—"}</strong>
          <div style={{ color: MUTED, fontSize: 11 }}>Shared production release</div>
        </div>
        <div style={{ border: `1px solid ${BORDER}`, borderRadius: 8, padding: 12 }}>
          <div style={{ color: MUTED, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em" }}>Deployment scope</div>
          <strong style={{ display: "block", fontSize: 15, marginTop: 8 }}>All companies</strong>
          <div style={{ color: MUTED, fontSize: 11 }}>One shared Vercel deployment</div>
        </div>
      </div>

      {loading && <p role="status" style={{ color: MUTED, fontSize: 13, marginTop: 14 }}>Loading verified release receipts…</p>}
      {error && <div role="alert" style={{ color: RED, background: "rgba(240,85,74,0.08)", border: "1px solid rgba(240,85,74,0.35)", borderRadius: 7, padding: 10, marginTop: 14, fontSize: 13 }}>
        {error}
        {(error.toLowerCase().includes("setup is incomplete") || error.toLowerCase().includes("integration is not configured")) && <div style={{ marginTop: 7 }}><a href={SETUP_GUIDE} target="_blank" rel="noreferrer" style={{ color: "#7DBBFF", textDecoration: "underline" }}>Open one-time Release Manager setup instructions</a></div>}
      </div>}

      {!loading && !error && (
        <div style={{ marginTop: 15, display: "grid", gap: 12 }}>
          <label style={{ display: "grid", gap: 5, fontSize: 12, color: MUTED }}>
            Published EMS version
            <select aria-label="Published EMS version" value={selectedRelease} onChange={(event) => { setSelectedRelease(event.target.value); setConfirming(false); setNotice(null); }} style={FIELD}>
              <option value="">{available.length ? "Select a newer release" : "No newer validated release available"}</option>
              {(catalog?.releases || []).map((release) => {
                const canDeploy = release.deployable && release.releaseSequence > catalog.current.releaseSequence;
                return <option key={release.releaseId} value={canDeploy ? release.releaseId : ""} disabled={!canDeploy}>{release.releaseId} · {release.title}{canDeploy ? "" : " · not available for forward deployment"}</option>;
              })}
            </select>
          </label>

          <label style={{ display: "grid", gap: 5, fontSize: 12, color: MUTED }}>
            Deployment target
            <select aria-label="Deployment target" value={target} onChange={(event) => { setTarget(event.target.value); setConfirming(false); }} style={FIELD}>
              <option value="shared">All companies · shared production deployment</option>
              <option value="company" disabled>Specific company · isolated deployment not configured</option>
            </select>
          </label>

          {selected && <div style={{ background: "var(--ems-sunken, #0D131B)", border: `1px solid ${BORDER}`, borderRadius: 7, padding: 11, fontSize: 12, display: "grid", gap: 5 }}>
            <div><span style={{ color: MUTED }}>Selected release: </span><strong>{selected.releaseId}</strong></div>
            <div><span style={{ color: MUTED }}>Published: </span>{formatDate(selected.publishedAt)}</div>
            <div><span style={{ color: MUTED }}>Package SHA-256: </span><code style={{ overflowWrap: "anywhere" }}>{selected.archiveSha256}</code></div>
            <div style={{ color: AMBER, lineHeight: 1.45 }}>Deploying this release changes the shared application for every company using this production deployment.</div>
          </div>}

          {!available.length && <p style={{ color: MUTED, fontSize: 12, margin: 0 }}>Only newer releases with a successful candidate-test receipt and no unapplied database migration can be selected. Older releases are intentionally excluded from the normal deployment flow.</p>}

          {confirming && selected && <div role="group" aria-label="Confirm production deployment" style={{ border: "1px solid rgba(245,147,74,0.5)", background: "rgba(245,147,74,0.07)", borderRadius: 8, padding: 12 }}>
            <strong style={{ color: AMBER, fontSize: 13 }}>Confirm shared production deployment</strong>
            <p style={{ color: MUTED, fontSize: 12, lineHeight: 1.5 }}>Queue {selected.releaseId} for all companies? The workflow will re-verify the release receipt, source commit, database requirement and current live version before deploying. This action does not complete the deployment immediately.</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" onClick={queueDeployment} disabled={queueing} style={queueing ? DISABLED_BUTTON : { ...BUTTON, borderColor: "rgba(245,147,74,0.55)", color: AMBER }}>{queueing ? "Queueing…" : "Confirm and queue deployment"}</button>
              <button type="button" onClick={() => setConfirming(false)} disabled={queueing} style={BUTTON}>Cancel</button>
            </div>
          </div>}

          {!confirming && <button type="button" onClick={() => setConfirming(true)} disabled={!selected || target !== "shared" || queueing} style={!selected || target !== "shared" ? DISABLED_BUTTON : { ...BUTTON, borderColor: "rgba(52,211,153,0.45)", color: GREEN, justifySelf: "start" }}>Review deployment</button>}

          {notice && <div role="status" style={{ border: "1px solid rgba(52,211,153,0.4)", background: "rgba(52,211,153,0.07)", padding: 11, borderRadius: 7, fontSize: 13 }}>
            <strong style={{ color: GREEN }}>{notice.releaseId} queued successfully</strong>
            <p style={{ color: MUTED, margin: "5px 0 8px", fontSize: 12 }}>{notice.message || "The deployment workflow has been queued. Verify the final live version after it completes."}</p>
            <a href={notice.workflowUrl} target="_blank" rel="noreferrer" style={{ color: "#7DBBFF", textDecoration: "underline" }}>View deployment workflow</a>
          </div>}
        </div>
      )}

      <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: 11, marginTop: 16, color: MUTED, fontSize: 11, lineHeight: 1.5 }}>
        Company-specific releases require isolated application deployments and company-to-deployment routing. The current EMS architecture is shared, so this manager never changes a company's version label independently of its actual running code.
      </div>
    </section>
  );
}
