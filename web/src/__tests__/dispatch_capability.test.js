import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CallDraftTray, blankForm, formFromIncident, openCallDraft } from "../consoles/call_form.jsx";
import {
  capabilityNeededLabel,
  getRecommendation,
  hasRecordedCapability,
  normalizeCapabilityNeeded,
  normalizeIncidentCapability,
} from "../dispatch_capability.js";

const makeUnit = (id, capability, status = "available") => ({
  id,
  designation: id,
  capability,
  crew: [{ id: `${id}-crew` }],
  status,
});

const chooseFirst = (pool) => pool.length
  ? { unit: pool[0], miles: null, etaMin: null }
  : null;

const availableUnits = [
  makeUnit("BLS-1", "BLS"),
  makeUnit("ALS-1", "ALS"),
  makeUnit("CCT-1", "CCT"),
];

const incident = (priority, capabilityNeeded) => ({
  id: "test-incident",
  priority,
  capabilityNeeded,
  assignedUnits: [],
});

afterEach(() => cleanup());

describe("dispatch clinical capability recording", () => {
  it.each([
    ["BLS", "BLS"],
    [" als ", "ALS"],
    ["cct", "CCT"],
  ])("normalizes an explicitly selected capability (%s)", (input, expected) => {
    expect(normalizeCapabilityNeeded(input)).toBe(expected);
  });

  it.each([undefined, null, "", "   ", "EMT", "ADVANCED", 2])(
    "rejects missing or unsupported capability values (%s)",
    (input) => {
      expect(normalizeCapabilityNeeded(input)).toBeNull();
    },
  );

  it("reads only capability_needed from the API, never inferring it from priority", () => {
    expect(normalizeIncidentCapability({ priority: "critical", capability_needed: "BLS" })).toBe("BLS");
    expect(normalizeIncidentCapability({ priority: "routine", capability_needed: "ALS" })).toBe("ALS");
    expect(normalizeIncidentCapability({ priority: "critical" })).toBeNull();
  });

  it("shows a clear warning label for missing or invalid values", () => {
    expect(hasRecordedCapability("BLS")).toBe(true);
    expect(hasRecordedCapability("UNKNOWN")).toBe(false);
    expect(capabilityNeededLabel("ALS")).toBe("ALS");
    expect(capabilityNeededLabel(null)).toBe("CARE LEVEL NOT RECORDED");
  });

  it("does not recommend any unit when care level is missing, even for a critical call", () => {
    expect(getRecommendation(incident("critical", null), availableUnits, chooseFirst)).toBeNull();
  });

  it.each([
    ["critical", "BLS", "BLS-1"],
    ["routine", "ALS", "ALS-1"],
    ["emergent", "CCT", "CCT-1"],
  ])("matches the recorded care level independently of priority (%s / %s)", (priority, level, expectedUnit) => {
    const result = getRecommendation(incident(priority, level), availableUnits, chooseFirst);
    expect(result?.best?.unit.id).toBe(expectedUnit);
    expect(result?.isMismatch).toBe(false);
  });

  it("preserves the existing advisory mismatch fallback when no exact unit is free", () => {
    const onlyBls = [makeUnit("BLS-ONLY", "BLS")];
    const result = getRecommendation(incident("routine", "ALS"), onlyBls, chooseFirst);
    expect(result?.best?.unit.id).toBe("BLS-ONLY");
    expect(result?.isMismatch).toBe(true);
  });

  it("does not recommend an uncrewed or unavailable unit", () => {
    const unavailable = [
      { ...makeUnit("ALS-OFF", "ALS", "out_of_service"), crew: [{ id: "c1" }] },
      { ...makeUnit("CCT-EMPTY", "CCT"), crew: [] },
    ];
    expect(getRecommendation(incident("critical", "ALS"), unavailable, chooseFirst)).toBeNull();
  });

  it("keeps new calls preselected to BLS", () => {
    expect(blankForm().capabilityNeeded).toBe("BLS");
  });

  it("requires an explicit care-level choice before saving an incident whose API value was missing", () => {
    const form = formFromIncident({
      type: "emergency_911",
      priority: "critical",
      capabilityNeeded: null,
      address: "Synthetic dispatch location",
    });
    render(React.createElement(CallDraftTray, { session: null }));
    act(() => openCallDraft({ editingId: "synthetic-incident", form }));

    const save = screen.getByRole("button", { name: "Save changes" });
    expect(save.disabled).toBe(true);
    expect(screen.getByRole("alert").textContent).toContain("Choose BLS, ALS or CCT before saving");

    const als = screen.getByRole("button", { name: "ALS" });
    fireEvent.click(als);
    expect(als.getAttribute("aria-pressed")).toBe("true");
    expect(save.disabled).toBe(false);
  });

  it("rejects a submitted edit form even when the disabled save control is bypassed", () => {
    const form = formFromIncident({
      type: "emergency_911",
      priority: "critical",
      capabilityNeeded: null,
      address: "Synthetic dispatch location",
    });
    render(React.createElement(CallDraftTray, { session: null }));
    act(() => openCallDraft({ editingId: "synthetic-incident", form }));

    const save = screen.getByRole("button", { name: "Save changes" });
    expect(save.disabled).toBe(true);
    fireEvent.submit(save.closest("form"));
    expect(screen.getByText("Choose BLS, ALS or CCT before saving this call.")).toBeTruthy();
  });
});
