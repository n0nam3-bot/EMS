export const DISPATCH_RELIABILITY_EVENT = "ems:dispatch-reliability";
export const DISPATCH_STALE_AFTER_MS = 30_000;
export const DISPATCH_REFRESH_EVENT = "ems-calls-changed";
const SNAPSHOT_KEY = "__emsDispatchReliabilitySnapshot";
const INSTALL_KEY = "__emsDispatchReliabilityInstalled";
const RECONCILIATION_RESOURCES = ["incidents", "units"];

function requestParts(input, init = {}, baseUrl = "http://localhost") {
  const requestUrl = typeof input === "string" || input instanceof URL
    ? String(input)
    : input?.url || String(input);
  let url;
  try {
    url = new URL(requestUrl, baseUrl);
  } catch {
    return null;
  }
  const method = String(init.method || input?.method || "GET").toUpperCase();
  const path = url.pathname.replace(/^\/api(?=\/)/, "").replace(/\/$/, "") || "/";
  return { url, method, path };
}

export function getDispatchReadResource(input, init = {}, baseUrl) {
  const parts = requestParts(input, init, baseUrl);
  if (!parts || parts.method !== "GET") return null;
  if (parts.path === "/incidents") return "incidents";
  if (parts.path === "/units") return "units";
  return null;
}

export function isDispatchWrite(input, init = {}, baseUrl) {
  const parts = requestParts(input, init, baseUrl);
  if (!parts || !["POST", "PATCH", "PUT", "DELETE"].includes(parts.method)) return false;
  return parts.path === "/incidents"
    || /^\/incidents\/[^/]+\/(?:assignments(?:\/[^/]+)?|cancel|complete)$/.test(parts.path)
    || /^\/units\/[^/]+\/status$/.test(parts.path);
}

export function dispatchWriteKey(input, init = {}, baseUrl) {
  const parts = requestParts(input, init, baseUrl);
  if (!parts || !isDispatchWrite(input, init, baseUrl)) return null;
  // A unit can only have one in-flight status transition, regardless of the
  // target status selected while the first request is still pending.
  if (parts.method === "PATCH" && /^\/units\/[^/]+\/status$/.test(parts.path)) {
    return `${parts.method}:${parts.path}`;
  }
  // Assignment requests for different units are allowed concurrently, but
  // an identical assignment request is coalesced.
  const body = typeof init.body === "string" ? init.body : "";
  const includeBody = parts.path === "/incidents" || /^\/incidents\/[^/]+\/assignments$/.test(parts.path);
  return `${parts.method}:${parts.path}${includeBody ? `:${body}` : ""}`;
}

function cloneResponse(response) {
  return typeof response?.clone === "function" ? response.clone() : response;
}

export function getDispatchActionOutcomeMessage(status, hasRecentError = false) {
  if (status?.kind === "connection") {
    return {
      label: "Action outcome uncertain",
      detail: hasRecentError
        ? "The connection or server response failed during an action and calls and units could not both be refreshed. Verify the server state before retrying."
        : "The connection or server response failed during an action. Calls and units are refreshing from the server; verify the result before retrying.",
    };
  }
  if (status?.kind === "reconciled") {
    return {
      label: "Action needs verification",
      detail: "Calls and unit data were refreshed from the server. Verify the incident and assignment before retrying this action.",
    };
  }
  return null;
}

export function createDispatchFetchGuard({ fetchImpl, isDispatchActive, emit = () => {}, now = () => Date.now() }) {
  if (typeof fetchImpl !== "function") throw new TypeError("fetchImpl must be a function");
  if (typeof isDispatchActive !== "function") throw new TypeError("isDispatchActive must be a function");
  const pendingWrites = new Map();
  const uncertainWrites = new Set();
  let reconciliationPending = false;
  const reconciliationReadsStarted = new Set();
  const reconciliationReadsSucceeded = new Set();

  function markUncertainWrite(key, failedAt) {
    // An HTTP gateway/server error can arrive after an upstream transaction
    // committed. Treat it like a lost response and require fresh reads before
    // the identical operational action can be retried.
    uncertainWrites.add(key);
    reconciliationPending = true;
    reconciliationReadsStarted.clear();
    reconciliationReadsSucceeded.clear();
    emit({ type: "write-failure", failedAt });
  }

  function recordReconciliationRead(resource, receivedAt) {
    if (!reconciliationPending || !reconciliationReadsStarted.has(resource)) return;
    reconciliationReadsSucceeded.add(resource);
    if (RECONCILIATION_RESOURCES.every((required) => reconciliationReadsSucceeded.has(required))) {
      reconciliationPending = false;
      uncertainWrites.clear();
      reconciliationReadsStarted.clear();
      reconciliationReadsSucceeded.clear();
      emit({ type: "write-reconciled", receivedAt });
    }
  }

  return async function dispatchFetch(input, init = {}) {
    if (!isDispatchActive()) return fetchImpl(input, init);
    const resource = getDispatchReadResource(input, init);
    if (resource) {
      // Only reads that start after an uncertain write can reconcile it. A
      // poll already in flight when the connection dropped is not sufficient.
      if (reconciliationPending) reconciliationReadsStarted.add(resource);
      emit({ type: "read-start", resource, attemptedAt: now() });
      try {
        const response = await fetchImpl(input, init);
        const receivedAt = now();
        if (response.ok) {
          // DispatchConsole maps both list payloads after parsing. A 200 with
          // malformed JSON or the wrong top-level shape is not a successful
          // reconciliation and must not unlock an uncertain operational write.
          let validListPayload = false;
          try {
            const readableClone = response.clone?.();
            if (readableClone && typeof readableClone.json === "function") {
              validListPayload = Array.isArray(await readableClone.json());
            }
          } catch {
            validListPayload = false;
          }
          if (validListPayload) {
            emit({
              type: "read-success",
              resource,
              receivedAt,
              serverTime: response.headers?.get?.("X-Server-Time") || null,
            });
            recordReconciliationRead(resource, receivedAt);
          } else {
            emit({
              type: "read-failure",
              resource,
              receivedAt,
              status: response.status,
              message: "Dispatch list response could not be validated",
            });
          }
        } else {
          emit({ type: "read-failure", resource, receivedAt, status: response.status });
        }
        return response;
      } catch (error) {
        emit({ type: "read-failure", resource, receivedAt: now(), message: error?.message || "Network request failed" });
        throw error;
      }
    }

    const key = dispatchWriteKey(input, init);
    if (!key) return fetchImpl(input, init);
    if (uncertainWrites.has(key)) {
      emit({ type: "write-blocked-uncertain" });
      throw new Error("A previous attempt may already have reached the server. Wait for calls and unit data to refresh, verify the result, then retry.");
    }

    const existing = pendingWrites.get(key);
    if (existing) {
      emit({ type: "write-coalesced" });
      const response = await existing;
      return cloneResponse(response);
    }
    emit({ type: "write-start", startedAt: now() });
    const flight = Promise.resolve().then(() => fetchImpl(input, init));
    pendingWrites.set(key, flight);
    try {
      const response = await flight;
      if (!response.ok) {
        if (response.status === 408 || response.status >= 500) {
          markUncertainWrite(key, now());
        } else {
          emit({ type: "write-refused", status: response.status });
        }
      }
      return cloneResponse(response);
    } catch (error) {
      // The request may have committed before the connection failed. Never
      // replay it automatically; block the identical action until both
      // authoritative Dispatch lists have been fetched successfully.
      markUncertainWrite(key, now());
      throw error;
    } finally {
      if (pendingWrites.get(key) === flight) pendingWrites.delete(key);
      emit({ type: "write-end", endedAt: now() });
    }
  };
}

function emptySnapshot() {
  return {
    reads: {
      incidents: { lastSuccessAt: null, serverTime: null, lastErrorAt: null },
      units: { lastSuccessAt: null, serverTime: null, lastErrorAt: null },
    },
    pendingActions: 0,
    lastActionStatus: null,
  };
}

function dispatchRouteIsActive(win) {
  const route = String(win.location?.hash || "").replace(/^#/, "").split("?")[0];
  return route === "/dispatch" || route.startsWith("/dispatch/");
}

export function installDispatchReliability(win = globalThis.window) {
  if (!win || typeof win.fetch !== "function" || !win.document) return () => {};
  if (win[INSTALL_KEY]) return win[INSTALL_KEY].dispose;

  const snapshot = emptySnapshot();
  win[SNAPSHOT_KEY] = snapshot;
  const originalFetch = win.fetch.bind(win);
  let activeControl = null;
  let activeControlAt = 0;
  const notify = (event) => {
    if (event.type === "read-start") {
      const prev = snapshot.reads[event.resource];
      snapshot.reads[event.resource] = { ...prev, lastAttemptAt: event.attemptedAt };
    } else if (event.type === "read-success") {
      const prev = snapshot.reads[event.resource];
      snapshot.reads[event.resource] = {
        ...prev,
        lastSuccessAt: event.receivedAt,
        serverTime: event.serverTime,
        lastErrorAt: null,
      };
    } else if (event.type === "read-failure") {
      const prev = snapshot.reads[event.resource];
      snapshot.reads[event.resource] = { ...prev, lastAttemptAt: event.receivedAt, lastErrorAt: event.receivedAt };
    } else if (event.type === "write-start") {
      snapshot.pendingActions += 1;
      // Keep an unresolved connection warning visible until both lists have
      // been refreshed, even if the dispatcher starts a different action.
      if (snapshot.lastActionStatus?.kind !== "connection") snapshot.lastActionStatus = null;
    } else if (event.type === "write-refused") {
      snapshot.lastActionStatus = { kind: "refused", status: event.status, at: Date.now() };
    } else if (event.type === "write-failure") {
      snapshot.lastActionStatus = { kind: "connection", at: event.failedAt || Date.now() };
    } else if (event.type === "write-reconciled") {
      snapshot.lastActionStatus = { kind: "reconciled", at: event.receivedAt || Date.now() };
    } else if (event.type === "write-end") {
      snapshot.pendingActions = Math.max(0, snapshot.pendingActions - 1);
    }
    win.dispatchEvent(new win.CustomEvent(DISPATCH_RELIABILITY_EVENT, { detail: { ...event, snapshot: { ...snapshot, reads: { ...snapshot.reads } } } }));
    if (event.type === "write-failure" && dispatchRouteIsActive(win)) {
      // DispatchConsole already listens for this invalidation and reloads both
      // /incidents and /units from the authenticated server API.
      win.dispatchEvent(new win.CustomEvent(DISPATCH_REFRESH_EVENT, {
        detail: { source: "dispatch-write-outcome-uncertain" },
      }));
    }
  };

  function captureControl(event) {
    if (!dispatchRouteIsActive(win)) return;
    const target = event.target;
    const control = target?.closest?.("button, input[type='submit'], select, [role='button']");
    if (!control || control.disabled) return;
    activeControl = control;
    activeControlAt = Date.now();
  }

  function lockLastControl() {
    const control = activeControl;
    activeControl = null;
    if (!control || Date.now() - activeControlAt > 2500 || !control.isConnected || control.disabled) return () => {};
    const oldDisabled = Boolean(control.disabled);
    const oldBusy = control.getAttribute("aria-busy");
    control.disabled = true;
    control.setAttribute("aria-busy", "true");
    control.dataset.emsPending = "true";
    return () => {
      if (!control.isConnected) return;
      control.disabled = oldDisabled;
      if (oldBusy == null) control.removeAttribute("aria-busy");
      else control.setAttribute("aria-busy", oldBusy);
      delete control.dataset.emsPending;
    };
  }

  const guardedFetch = createDispatchFetchGuard({
    fetchImpl: originalFetch,
    isDispatchActive: () => dispatchRouteIsActive(win),
    emit: notify,
  });
  const wrappedFetch = async (input, init) => {
    const parts = requestParts(input, init, win.location?.href);
    if (!dispatchRouteIsActive(win) || !parts || !isDispatchWrite(input, init, win.location?.href)) {
      return guardedFetch(input, init);
    }
    const unlock = lockLastControl();
    try {
      return await guardedFetch(input, init);
    } finally {
      unlock();
    }
  };
  win.document.addEventListener("click", captureControl, true);
  win.document.addEventListener("change", captureControl, true);
  win.fetch = wrappedFetch;

  const dispose = () => {
    win.document.removeEventListener("click", captureControl, true);
    win.document.removeEventListener("change", captureControl, true);
    if (win.fetch === wrappedFetch) win.fetch = originalFetch;
    delete win[SNAPSHOT_KEY];
    delete win[INSTALL_KEY];
  };
  win[INSTALL_KEY] = { dispose };
  return dispose;
}

export function getDispatchReliabilitySnapshot(win = globalThis.window) {
  return win?.[SNAPSHOT_KEY] || emptySnapshot();
}
