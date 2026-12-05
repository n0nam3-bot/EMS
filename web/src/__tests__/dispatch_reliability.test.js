import { describe, expect, it, vi } from "vitest";
import {
  createDispatchFetchGuard,
  dispatchWriteKey,
  getDispatchReadResource,
  isDispatchWrite,
} from "../dispatch_reliability.js";

const base = "https://ems.example.test/api";

function makeResponse(body, { status = 200, headers = {} } = {}) {
  let consumed = false;
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name) => headers[name] ?? headers[name.toLowerCase()] ?? null },
    clone() { return makeResponse(body, { status, headers }); },
    async json() {
      if (consumed) throw new Error("body already consumed");
      consumed = true;
      return JSON.parse(body);
    },
  };
}

describe("Dispatch request classification", () => {
  it("recognizes incident and unit list refreshes", () => {
    expect(getDispatchReadResource(`${base}/incidents`)).toBe("incidents");
    expect(getDispatchReadResource(`${base}/units`)).toBe("units");
    expect(getDispatchReadResource(`${base}/reports`)).toBeNull();
  });

  it("recognizes lifecycle writes without matching unrelated APIs", () => {
    expect(isDispatchWrite(`${base}/incidents/abc/assignments`, { method: "POST", body: '{"unitId":"u1"}' })).toBe(true);
    expect(isDispatchWrite(`${base}/units/u1/status`, { method: "PATCH", body: '{"status":"available"}' })).toBe(true);
    expect(isDispatchWrite(`${base}/auth/login`, { method: "POST" })).toBe(false);
  });

  it("locks all target statuses for the same unit under one in-flight key", () => {
    const first = dispatchWriteKey(`${base}/units/u1/status`, { method: "PATCH", body: '{"status":"available"}' });
    const second = dispatchWriteKey(`${base}/units/u1/status`, { method: "PATCH", body: '{"status":"out_of_service"}' });
    expect(first).toBe(second);
  });
});

describe("Dispatch fetch guard", () => {
  it("records server time for successful list reads", async () => {
    const emit = vi.fn();
    const fetchImpl = vi.fn(async () => makeResponse("[]", {
      status: 200,
      headers: { "Content-Type": "application/json", "X-Server-Time": "2026-12-04T12:00:00.000Z" },
    }));
    const guarded = createDispatchFetchGuard({ fetchImpl, isDispatchActive: () => true, emit, now: () => 1000 });
    await guarded(`${base}/incidents`);
    expect(emit).toHaveBeenCalledWith(expect.objectContaining({
      type: "read-success", resource: "incidents", receivedAt: 1000,
      serverTime: "2026-12-04T12:00:00.000Z",
    }));
  });

  it("coalesces identical in-flight assignment requests and gives each caller a readable response", async () => {
    let release;
    const fetchImpl = vi.fn(() => new Promise((resolve) => { release = resolve; }));
    const emit = vi.fn();
    const guarded = createDispatchFetchGuard({ fetchImpl, isDispatchActive: () => true, emit });
    const url = `${base}/incidents/i1/assignments`;
    const init = { method: "POST", body: '{"unitId":"u1","role":"primary"}' };
    const first = guarded(url, init);
    const second = guarded(url, init);
    await Promise.resolve();
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    release(makeResponse('{"assignmentId":"a1"}', { status: 201, headers: { "Content-Type": "application/json" } }));
    const [a, b] = await Promise.all([first, second]);
    expect(await a.json()).toEqual({ assignmentId: "a1" });
    expect(await b.json()).toEqual({ assignmentId: "a1" });
    expect(emit).toHaveBeenCalledWith(expect.objectContaining({ type: "write-coalesced" }));
  });

  it("does not intercept requests when Dispatch is not the active screen", async () => {
    const fetchImpl = vi.fn(async () => makeResponse("ok"));
    const emit = vi.fn();
    const guarded = createDispatchFetchGuard({ fetchImpl, isDispatchActive: () => false, emit });
    await guarded(`${base}/incidents`);
    expect(emit).not.toHaveBeenCalled();
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("surfaces network failures to the freshness model and rethrows them", async () => {
    const emit = vi.fn();
    const guarded = createDispatchFetchGuard({
      fetchImpl: vi.fn(async () => { throw new Error("offline"); }),
      isDispatchActive: () => true,
      emit,
      now: () => 2000,
    });
    await expect(guarded(`${base}/units`)).rejects.toThrow("offline");
    expect(emit).toHaveBeenCalledWith(expect.objectContaining({ type: "read-failure", resource: "units", message: "offline" }));
  });
});
