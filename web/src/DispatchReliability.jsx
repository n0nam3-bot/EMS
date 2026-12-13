import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  DISPATCH_RELIABILITY_EVENT,
  DISPATCH_STALE_AFTER_MS,
  getDispatchActionOutcomeMessage,
  getDispatchReliabilitySnapshot,
} from "./dispatch_reliability.js";

const DISPATCH_HEADER_CONTROLS_SELECTOR =
  ".dispatch-root > div:nth-of-type(1) > div:nth-of-type(2)";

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

function findDispatchHeaderControls() {
  return document.querySelector(DISPATCH_HEADER_CONTROLS_SELECTOR);
}

export default function DispatchReliability() {
  const [snapshot, setSnapshot] = useState(() => getDispatchReliabilitySnapshot());
  const [now, setNow] = useState(() => Date.now());
  const [active, setActive] = useState(() => isDispatchRoute());
  const [headerTarget, setHeaderTarget] = useState(null);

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

  // Dispatch is mounted by the application router after this global component.
  // Observe the app root so this indicator can attach when the console appears or
  // is replaced, without adding a permanent overlay over the work area.
  useEffect(() => {
    if (!active) {
      setHeaderTarget(null);
      return undefined;
    }
    const root = document.getElementById("root") || document.body;
    const refreshTarget = () => {
      const nextTarget = findDispatchHeaderControls();
      setHeaderTarget((current) => (current === nextTarget ? current : nextTarget));
    };
    refreshTarget();
    const observer = new MutationObserver(refreshTarget);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [active]);

  if (!active) return null;
  const reads = snapshot.reads || {};
  const values = [reads.incidents, reads.units];
  const hasStarted = values.some((item) => Number.isFinite(item?.lastAttemptAt));
  if (!hasStarted || !headerTarget) return null; // Demo data has no server polling.
  const lastSuccesses = values.map((item) => item?.lastSuccessAt).filter(Number.isFinite);
  const allLoaded = lastSuccesses.length === 2;
  const oldestAt = allLoaded ? Math.min(...lastSuccesses) : null;
  const stale = oldestAt == null || now - oldestAt > DISPATCH_STALE_AFTER_MS;
  const hasRecentError = values.some((item) => item?.lastErrorAt && (!item.lastSuccessAt || item.lastErrorAt > item.lastSuccessAt));
  const actionOutcome = getDispatchActionOutcomeMessage(snapshot.lastActionStatus, hasRecentError);
  let label = "Live data syncing";
  let detail = formatSyncTime(reads);
  let background = "var(--ems-ui-info-bg)";
  let border = "var(--ems-ui-info-border)";
  let indicator = "var(--ems-ui-info)";

  if (actionOutcome) {
    label = actionOutcome.label;
    detail = actionOutcome.detail;
    background = "var(--ems-ui-warning-bg)";
    border = "var(--ems-ui-warning-border)";
    indicator = "var(--ems-ui-warning)";
  } else if (hasRecentError) {
    label = "Connection issue";
    detail = allLoaded ? `Showing last successful data · ${detail}` : "Waiting for the Dispatch API to respond";
    background = "var(--ems-ui-warning-bg)";
    border = "var(--ems-ui-warning-border)";
    indicator = "var(--ems-ui-warning)";
  } else if (stale) {
    label = "Dispatch data may be stale";
    detail = allLoaded ? detail : "Waiting for initial incident and unit data";
    background = "var(--ems-ui-warning-bg)";
    border = "var(--ems-ui-warning-border)";
    indicator = "var(--ems-ui-warning)";
  } else if (Number.isFinite(snapshot.pendingActions) && snapshot.pendingActions > 0) {
    label = "Live data syncing";
  } else {
    label = "Dispatch data live";
    background = "var(--ems-ui-success-bg)";
    border = "var(--ems-ui-success-border)";
    indicator = "var(--ems-ui-success)";
  }

  const accessibleDetail = detail;
  const compactDetail = detail.startsWith("Last server sync ")
    ? `Last sync ${detail.slice("Last server sync ".length)}`
    : detail;
  return createPortal(
    <aside
      role="status"
      aria-live="polite"
      aria-label={`Dispatch data freshness: ${label}. ${accessibleDetail}`}
      title={`${label} · ${accessibleDetail}`}
      data-testid="dispatch-data-freshness"
      style={{
        display: "inline-flex",
        alignItems: "center",
        flex: "0 1 auto",
        flexWrap: "wrap",
        gap: "4px 8px",
        minWidth: 0,
        maxWidth: "100%",
        padding: "5px 8px",
        border: `1px solid ${border}`,
        borderRadius: 8,
        background,
        color: "var(--ems-ui-text-primary)",
        font: "11px/1.3 system-ui, sans-serif",
        verticalAlign: "middle",
      }}
    >
      <span
        aria-hidden="true"
        style={{
          display: "inline-block",
          flex: "0 0 7px",
          width: 7,
          height: 7,
          borderRadius: "50%",
          background: indicator,
        }}
      />
      <span style={{ minWidth: 0, fontWeight: 700, overflowWrap: "anywhere" }}>{label}</span>
      <span style={{ minWidth: 0, color: "var(--ems-ui-text-secondary)", overflowWrap: "anywhere" }}>{compactDetail}</span>
      {snapshot.pendingActions > 0 && (
        <span style={{ flex: "0 0 auto", fontWeight: 600 }}>
          Saving {snapshot.pendingActions}…
        </span>
      )}
    </aside>,
    headerTarget,
  );
}
