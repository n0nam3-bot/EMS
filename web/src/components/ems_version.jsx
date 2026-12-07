import React, { useEffect, useState } from "react";

const DEFAULT_API_BASE = import.meta.env?.VITE_API_URL || `${window.location.origin}/api`;

async function readVersion(apiBaseUrl, signal) {
  const response = await fetch(`${apiBaseUrl}/version`, {
    method: "GET",
    cache: "no-store",
    headers: { Accept: "application/json" },
    signal,
  });
  if (!response.ok) throw new Error(`Version information is unavailable (${response.status}).`);
  const value = await response.json();
  if (!value || typeof value.releaseId !== "string" || !/^EMS-[0-9]{4}$/.test(value.releaseId)) {
    throw new Error("The server returned invalid EMS version information.");
  }
  return value;
}

function useEmsVersion(apiBaseUrl) {
  const [version, setVersion] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!apiBaseUrl) {
      setVersion(null);
      setError("");
      setLoading(false);
      return undefined;
    }
    const controller = new AbortController();
    setLoading(true);
    setError("");
    readVersion(apiBaseUrl, controller.signal)
      .then((value) => { if (!controller.signal.aborted) setVersion(value); })
      .catch((err) => { if (!controller.signal.aborted) setError(err.message || "Version information is unavailable."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [apiBaseUrl]);
  return { version, error, loading };
}

function channelLabel(channel) {
  if (channel === "production") return "Production";
  if (channel === "preview") return "Preview";
  if (channel === "development" || channel === "local") return "Development";
  return "Vercel deployment";
}

function VersionFacts({ version, compact = false }) {
  if (!version) return null;
  const commit = version.sourceCommit ? version.sourceCommit.slice(0, 7) : "Not supplied by hosting platform";
  const rowStyle = { display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 16, fontSize: 13 };
  const labelStyle = { color: "var(--ems-muted, #A9B6C6)" };
  const valueStyle = { color: "var(--ems-text, #E7ECF2)", textAlign: "right", overflowWrap: "anywhere" };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: compact ? 8 : 12 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span style={{ color: "var(--ems-muted, #A9B6C6)", fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase" }}>Application release</span>
        <strong style={{ color: "var(--ems-success, #34D399)", fontSize: compact ? 24 : 30, lineHeight: 1.15 }}>{version.releaseId}</strong>
        <span style={{ color: "var(--ems-muted, #A9B6C6)", fontSize: 12 }}>Release {version.releaseSequence}</span>
      </div>
      <div style={{ borderTop: "1px solid var(--ems-border, #283545)", paddingTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={rowStyle}><span style={labelStyle}>Backend build marker</span><strong style={valueStyle}>{version.backendBuild}</strong></div>
        <div style={rowStyle}><span style={labelStyle}>Deployment channel</span><strong style={valueStyle}>{channelLabel(version.channel)}</strong></div>
        <div style={rowStyle}><span style={labelStyle}>Source commit</span><code style={{ ...valueStyle, fontSize: 12 }}>{commit}</code></div>
      </div>
    </div>
  );
}

const panelStyle = {
  background: "var(--ems-panel, #131A24)",
  color: "var(--ems-text, #E7ECF2)",
  border: "1px solid var(--ems-border, #283545)",
  borderRadius: 10,
  padding: 16,
};

export function AboutEmsButton({ apiBaseUrl = DEFAULT_API_BASE }) {
  const [open, setOpen] = useState(false);
  const { version, error, loading } = useEmsVersion(open ? apiBaseUrl : null);
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        style={{ padding: "4px 10px", borderRadius: 6, fontSize: 13, color: "var(--ems-muted, #A9B6C6)", border: "1px solid var(--ems-border, #232C3A)", background: "transparent", cursor: "pointer" }}
      >About EMS</button>
      {open && (
        <div
          onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}
          style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(0,0,0,0.72)", display: "grid", placeItems: "center", padding: 16 }}
        >
          <section role="dialog" aria-modal="true" aria-labelledby="ems-about-title" style={{ ...panelStyle, width: "min(100%, 460px)", boxShadow: "0 24px 80px rgba(0,0,0,0.5)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", marginBottom: 16 }}>
              <div>
                <div style={{ color: "var(--ems-muted, #A9B6C6)", fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase" }}>System information</div>
                <h2 id="ems-about-title" style={{ margin: "4px 0 0", fontSize: 20, fontWeight: 700 }}>About EMS</h2>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close About EMS" style={{ color: "var(--ems-text, #E7ECF2)", border: "1px solid var(--ems-border, #283545)", background: "var(--ems-sunken, #0D131B)", borderRadius: 6, padding: "6px 10px", cursor: "pointer" }}>Close</button>
            </div>
            {loading && <p role="status" style={{ color: "var(--ems-muted, #A9B6C6)", fontSize: 13 }}>Checking deployed version…</p>}
            {error && <p role="alert" style={{ color: "var(--ems-danger, #FCA5A5)", fontSize: 13 }}>{error}</p>}
            {version && <VersionFacts version={version} />}
            <p style={{ margin: "16px 0 0", paddingTop: 12, borderTop: "1px solid var(--ems-border, #283545)", color: "var(--ems-muted, #A9B6C6)", fontSize: 12, lineHeight: 1.5 }}>
              All companies using this shared EMS deployment run the same application release. Company records and operational data remain separated by the platform’s tenant controls.
            </p>
          </section>
        </div>
      )}
    </>
  );
}

export function EmsVersionPanel({ apiBaseUrl = DEFAULT_API_BASE }) {
  const { version, error, loading } = useEmsVersion(apiBaseUrl);
  return (
    <section aria-labelledby="ems-platform-version-title" style={{ ...panelStyle, maxWidth: 860, margin: "16px 16px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ color: "var(--ems-muted, #A9B6C6)", fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase" }}>Deployment status</div>
          <h2 id="ems-platform-version-title" style={{ margin: "4px 0 6px", fontSize: 16, fontWeight: 700 }}>Application version</h2>
          <p style={{ margin: 0, color: "var(--ems-muted, #A9B6C6)", fontSize: 12, lineHeight: 1.5 }}>Shared by all companies on this deployment.</p>
        </div>
        <span style={{ color: "var(--ems-success, #34D399)", border: "1px solid var(--ems-success-border, #2E5943)", background: "var(--ems-success-soft, rgba(52,211,153,0.08))", borderRadius: 6, padding: "4px 8px", fontSize: 11 }}>Live version endpoint</span>
      </div>
      <div style={{ marginTop: 14 }}>
        {loading && <p role="status" style={{ color: "var(--ems-muted, #A9B6C6)", fontSize: 13 }}>Loading deployed version…</p>}
        {error && <p role="alert" style={{ color: "var(--ems-danger, #FCA5A5)", fontSize: 13 }}>{error}</p>}
        {version && <VersionFacts version={version} compact />}
      </div>
    </section>
  );
}
