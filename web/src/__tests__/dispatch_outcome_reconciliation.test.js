import { describe, expect, it, vi } from "vitest";
import {
  createDispatchFetchGuard,
  getDispatchActionOutcomeMessage,
  installDispatchReliability,
} from "../dispatch_reliability.js";

const base = "https://ems.example.test/api";
function makeResponse(body, { status = 200, headers = {} } = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name) => headers[name] ?? headers[name.toLowerCase()] ?? null },
    clone() { return makeResponse(body, { status, headers }); },
    async json() { return JSON.parse(body); },
  };
}

const callRequest = {
  input: `${base}/incidents`,
  init: { method: "POST", body: '{"type":"emergency_911","address":"Demo Station Road"}' },
};

describe("Dispatch uncertain write reconciliation", () => {
  it("blocks an identical retry until both authoritative lists refresh, without replaying the write", async () => {
    const fetchImpl = vi.fn()
      .mockRejectedValueOnce(new Error("connection dropped after request"))
      .mockResolvedValueOnce(makeResponse("[]"))
      .mockResolvedValueOnce(makeResponse("[]"))
      .mockResolvedValueOnce(makeResponse('{"id":"demo-incident-1"}', { status: 201 }));
    const emit = vi.fn();
    const guarded = createDispatchFetchGuard({ fetchImpl, isDispatchActive: () => true, emit });

    await expect(guarded(callRequest.input, callRequest.init)).rejects.toThrow("connection dropped");
    await expect(guarded(callRequest.input, callRequest.init)).rejects.toThrow("may already have reached the server");
    expect(fetchImpl).toHaveBeenCalledTimes(1);

    await guarded(`${base}/incidents`);
    await guarded(`${base}/units`);
    const response = await guarded(callRequest.input, callRequest.init);

    expect(response.status).toBe(201);
    expect(fetchImpl).toHaveBeenCalledTimes(4);
    expect(emit).toHaveBeenCalledWith(expect.objectContaining({ type: "write-reconciled" }));
  });

  it("keeps the action blocked when either reconciliation read fails", async () => {
    const fetchImpl = vi.fn()
      .mockRejectedValueOnce(new Error("connection dropped"))
      .mockResolvedValueOnce(makeResponse("[]"))
      .mockResolvedValueOnce(makeResponse('{"error":"temporary"}', { status: 503 }))
      .mockResolvedValueOnce(makeResponse("[]"))
      .mockResolvedValueOnce(makeResponse('{"id":"demo-incident-2"}', { status: 201 }));
    const guarded = createDispatchFetchGuard({ fetchImpl, isDispatchActive: () => true });

    await expect(guarded(callRequest.input, callRequest.init)).rejects.toThrow("connection dropped");
    await guarded(`${base}/incidents`);
    await guarded(`${base}/units`);
    await expect(guarded(callRequest.input, callRequest.init)).rejects.toThrow("may already have reached the server");
    expect(fetchImpl).toHaveBeenCalledTimes(3);

    await guarded(`${base}/units`);
    await expect(guarded(callRequest.input, callRequest.init)).resolves.toMatchObject({ status: 201 });
    expect(fetchImpl).toHaveBeenCalledTimes(5);
  });

  it("treats gateway/server errors as uncertain because the write may have committed upstream", async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(makeResponse('{"error":"gateway timeout"}', { status: 504 }))
      .mockResolvedValueOnce(makeResponse("[]"))
      .mockResolvedValueOnce(makeResponse("[]"))
      .mockResolvedValueOnce(makeResponse('{"id":"demo-incident-after-504"}', { status: 201 }));
    const emit = vi.fn();
    const guarded = createDispatchFetchGuard({ fetchImpl, isDispatchActive: () => true, emit });

    await expect(guarded(callRequest.input, callRequest.init)).resolves.toMatchObject({ status: 504 });
    await expect(guarded(callRequest.input, callRequest.init)).rejects.toThrow("may already have reached the server");
    await guarded(`${base}/incidents`);
    await guarded(`${base}/units`);
    await expect(guarded(callRequest.input, callRequest.init)).resolves.toMatchObject({ status: 201 });
    expect(fetchImpl).toHaveBeenCalledTimes(4);
    expect(emit).toHaveBeenCalledWith(expect.objectContaining({ type: "write-failure" }));
  });

  it("does not clear the retry lock on HTTP 200 responses with malformed or non-list payloads", async () => {
    const fetchImpl = vi.fn()
      .mockRejectedValueOnce(new Error("connection dropped"))
      .mockResolvedValueOnce(makeResponse('{"items":[]}'))
      .mockResolvedValueOnce(makeResponse("[]"))
      .mockResolvedValueOnce(makeResponse("not-json"))
      .mockResolvedValueOnce(makeResponse("[]"))
      .mockResolvedValueOnce(makeResponse('{"id":"demo-incident-after-valid-lists"}', { status: 201 }));
    const guarded = createDispatchFetchGuard({ fetchImpl, isDispatchActive: () => true });

    await expect(guarded(callRequest.input, callRequest.init)).rejects.toThrow("connection dropped");
    await guarded(`${base}/incidents`); // Object payload is not the Dispatch list shape.
    await guarded(`${base}/units`);
    await expect(guarded(callRequest.input, callRequest.init)).rejects.toThrow("may already have reached the server");

    await guarded(`${base}/incidents`); // Malformed JSON also cannot reconcile.
    await expect(guarded(callRequest.input, callRequest.init)).rejects.toThrow("may already have reached the server");

    await guarded(`${base}/incidents`);
    await expect(guarded(callRequest.input, callRequest.init)).resolves.toMatchObject({ status: 201 });
    expect(fetchImpl).toHaveBeenCalledTimes(6);
  });

  it("requests the existing Dispatch refresh event after a network-interrupted write", async () => {
    const dispatched = [];
    class TestCustomEvent {
      constructor(type, options = {}) {
        this.type = type;
        this.detail = options.detail;
      }
    }
    const fetchImpl = vi.fn(async () => { throw new Error("offline"); });
    const win = {
      fetch: fetchImpl,
      document: { addEventListener: vi.fn(), removeEventListener: vi.fn() },
      location: { hash: "#/dispatch", href: base },
      CustomEvent: TestCustomEvent,
      dispatchEvent: vi.fn((event) => { dispatched.push(event); return true; }),
    };
    const dispose = installDispatchReliability(win);
    try {
      await expect(win.fetch(callRequest.input, callRequest.init)).rejects.toThrow("offline");
      expect(dispatched.some((event) => event.type === "ems-calls-changed")).toBe(true);
      // installDispatchReliability replaces win.fetch with its wrapper. Assert
      // against the original spy to prove the uncertain write was sent once
      // and was not automatically replayed.
      expect(fetchImpl).toHaveBeenCalledTimes(1);
    } finally {
      dispose();
    }
  });

  it("does not let successful reads that started before the failure clear an uncertain write", async () => {
    let releaseOldIncidentRead;
    const oldIncidentRead = new Promise((resolve) => { releaseOldIncidentRead = resolve; });
    const fetchImpl = vi.fn()
      .mockImplementationOnce(() => oldIncidentRead)
      .mockRejectedValueOnce(new Error("connection dropped"))
      .mockResolvedValueOnce(makeResponse("[]"))
      .mockResolvedValueOnce(makeResponse("[]"))
      .mockResolvedValueOnce(makeResponse('{"id":"demo-incident-after-reconcile"}', { status: 201 }));
    const guarded = createDispatchFetchGuard({ fetchImpl, isDispatchActive: () => true });

    const oldRead = guarded(`${base}/incidents`);
    await Promise.resolve();
    await expect(guarded(callRequest.input, callRequest.init)).rejects.toThrow("connection dropped");
    releaseOldIncidentRead(makeResponse("[]"));
    await oldRead;

    // The pre-failure incident read cannot satisfy reconciliation. Both lists
    // must be requested again after the write outcome becomes uncertain.
    await guarded(`${base}/units`);
    await expect(guarded(callRequest.input, callRequest.init)).rejects.toThrow("may already have reached the server");
    await guarded(`${base}/incidents`);
    await expect(guarded(callRequest.input, callRequest.init)).resolves.toMatchObject({ status: 201 });
    expect(fetchImpl).toHaveBeenCalledTimes(5);
  });

  it("keeps request bodies and write-coalescing keys out of browser events", async () => {
    const dispatched = [];
    class TestCustomEvent {
      constructor(type, options = {}) {
        this.type = type;
        this.detail = options.detail;
      }
    }
    const fetchImpl = vi.fn(async () => { throw new Error("offline"); });
    const win = {
      fetch: fetchImpl,
      document: { addEventListener: vi.fn(), removeEventListener: vi.fn() },
      location: { hash: "#/dispatch", href: base },
      CustomEvent: TestCustomEvent,
      dispatchEvent: vi.fn((event) => { dispatched.push(event); return true; }),
    };
    const dispose = installDispatchReliability(win);
    try {
      await expect(win.fetch(callRequest.input, callRequest.init)).rejects.toThrow("offline");
      const serialized = JSON.stringify(dispatched.map((event) => event.detail));
      expect(serialized).not.toContain("Demo Station Road");
      expect(serialized).not.toContain(callRequest.init.body);
      expect(dispatched.find((event) => event.type === "ems-calls-changed")?.detail)
        .toEqual({ source: "dispatch-write-outcome-uncertain" });
    } finally {
      dispose();
    }
  });

  it("uses wording that never treats a refreshed state as proof the action succeeded", () => {
    expect(getDispatchActionOutcomeMessage({ kind: "connection" }).label).toBe("Action outcome uncertain");
    expect(getDispatchActionOutcomeMessage({ kind: "connection" }, true).detail).toContain("could not both be refreshed");
    const reconciled = getDispatchActionOutcomeMessage({ kind: "reconciled" });
    expect(reconciled.label).toBe("Action needs verification");
    expect(reconciled.detail).toContain("Verify the incident and assignment before retrying");
    expect(getDispatchActionOutcomeMessage({ kind: "refused", status: 409 })).toBeNull();
  });
});
