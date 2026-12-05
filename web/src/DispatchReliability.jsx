import React, { useEffect, useState } from "react";
import {
  DISPATCH_RELIABILITY_EVENT,
  DISPATCH_STALE_AFTER_MS,
  getDispatchReliabilitySnapshot,
} from "./dispatch_reliability.js";

function isDispatchRoute() {
  const route = String(window.location.hash || "").replace(/^#/, "").split("?")[0];
  return route === "/dispatch" || route.startsWith("/dispatch/");
}

function formatSyncTime(reads) {
  const timestamps = [reads.incidents?.lastSuccessAt, reads.units?.lastSuccessAt].filter(Number.isFinite);
  if (timestamps.length !== 2) return "Waiting for both incident and unit data";
  const oldestAt = Math.min(...timestamps);
  const serverValue = reads.incidents?.serverTime || reads.units?.serverTime;
  const parsedServer = serverValue ? Date.parse(serverValue) : NaN;
  const shownAt = Number.isFinite(parsedServer) ? parsedServer : oldestAt;
  return `Last server sync ${new Date(shownAt).toLocaleTimeString()}`;
}

export default function DispatchReliability() {
  const [snapshot, setSnapshot] = useState(() => getDispatchReliabilitySnapshot());
  const [now, setNow] = useState(() => Date.now());
  const [active, setActive] = useState(() => isDispatchRoute());

  useEffect(() => {
    const update = (event) => {
      if (event.detail?.snapshot) setSnapshot(event.detail.snapshot);
      else setSnapshot(getDispatchReliabilitySnapshot());
    };
    const routeChange = () => setActive(isDispatchRoute());
    const tick = window.setInterval(() => {
      setNow(Date.now());
      setSnapshot(getDispatchReliabilitySnapshot());
    }, 1000);
    window.addEventListener(DISPATCH_RELIABILITY_EVENT, update);
    window.addEventListener("hashchange", routeChange);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener(DISPATCH_RELIABILITY_EVENT, update);
      window.removeEventListener("hashchange", routeChange);
    };
  }, []);

  if (!active) return null;

  const reads = snapshot.reads || {};
  const values = [reads.incidents, reads.units];
  const hasStarted = values.some((item) => Number.isFinite(item?.lastAttemptAt));
  if (!hasStarted) return null; // The Dispatch demo has no server polling.
  const lastSuccesses = values.map((item) => item?.lastSuccessAt).filter(Number.isFinite);
  const allLoaded = lastSuccesses.length === 2;
  const oldestAt = allLoaded ? Math.min(...lastSuccesses) : null;
  const stale = oldestAt == null || now - oldestAt > DISPATCH_STALE_AFTER_MS;
  const hasRecentError = values.some((item) => item?.lastErrorAt && (!item.lastSuccessAt || item.lastErrorAt > item.lastSuccessAt));

  let label = "Live data syncing";
  let detail = formatSyncTime(reads);
  let background = "#203247";
  let border = "#466581";
  if (hasRecentError) {
    label = "Connection issue";
    detail = allLoaded ? `Showing last successful data · ${detail}` : "Waiting for the Dispatch API to respond";
    background = "#4a2b20";
    border = "#9b6245";
  } else if (stale) {
    label = "Dispatch data may be stale";
    detail = allLoaded ? detail : "Waiting for initial incident and unit data";
    background = "#4a3b1c";
    border = "#9c8248";
  } else {
    label = "Dispatch data live";
    background = "#193a31";
    border = "#397b66";
  }

  return (
    <aside
      role="status"
      aria-live="polite"
      aria-label="Dispatch data freshness"
      style={{
        position: "fixed", zIndex: 1200, right: 12, bottom: 12,
        maxWidth: "min(420px, calc(100vw - 24px))", padding: "9px 12px",
        border: `1px solid ${border}`, borderRadius: 9, background: background,
        color: "#f3f6fa", boxShadow: "0 4px 18px rgba(0,0,0,.25)",
        font: "12px/1.4 system-ui, sans-serif", pointerEvents: "none",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700 }}>
        <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: "50%", background: stale || hasRecentError ? "#f2bd62" : "#65d6a7" }} />
        <span>{label}</span>
        {snapshot.pendingActions > 0 && <span style={{ marginLeft: "auto", fontWeight: 500 }}>Saving {snapshot.pendingActions}…</span>}
      </div>
      <div style={{ marginTop: 2, color: "#d7e0e9" }}>{detail}</div>
    </aside>
  );
}
