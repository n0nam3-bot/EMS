import { describe, expect, it } from "vitest";
import {
  arePcrEntriesPersisted,
  getPcrSectionStatus,
  hasPcrContent,
  isPcrDispositionPersisted,
  isPcrNarrativePersisted,
  resolvePcrDestinationSelection,
  summarizePcrProgress,
} from "../pcr_completion.js";

describe("ePCR persisted-progress model", () => {
  it("detects content in every field of a section, not only its first field", () => {
    expect(hasPcrContent({ name: "", dob: "1990-01-01", allergies: "" })).toBe(true);
    expect(hasPcrContent({ chiefComplaint: "", primarySurvey: "Abdomen soft" })).toBe(true);
    expect(hasPcrContent({ dispatchedAt: "14:02", type: "" })).toBe(true);
    expect(hasPcrContent({ name: "", dob: "", allergies: "" })).toBe(false);
  });

  it("does not count patient, assessment or signature content as server-complete in a live chart", () => {
    const statuses = [
      getPcrSectionStatus({ live: true, hasLocalContent: true }),
      getPcrSectionStatus({ live: true, hasLocalContent: true }),
      getPcrSectionStatus({ live: true, hasLocalContent: true }),
    ];

    expect(statuses).toEqual(["local", "local", "local"]);
    expect(summarizePcrProgress(statuses)).toMatchObject({ total: 3, complete: 0, local: 3, remaining: 0 });
  });

  it("counts a live section only after a server read confirms it", () => {
    expect(getPcrSectionStatus({ live: true, hasLocalContent: true, isPersisted: true })).toBe("complete");
    expect(getPcrSectionStatus({ live: true, hasLocalContent: true, isPersisted: false })).toBe("local");
  });

  it("keeps demo progress behavior based on locally entered content", () => {
    expect(getPcrSectionStatus({ live: false, hasLocalContent: true })).toBe("complete");
    expect(getPcrSectionStatus({ live: false, hasLocalContent: false })).toBe("empty");
  });

  it("keeps empty optional sections neutral", () => {
    expect(getPcrSectionStatus({ live: true, hasLocalContent: false, optional: true })).toBe("optional");
  });

  it("clears stale facility IDs for typed destinations and resolves saved places", () => {
    expect(resolvePcrDestinationSelection("Unlisted Hospital", [
      { name: "Saved Facility", facility_id: "facility-1" },
    ])).toEqual({ destinationFacility: "Unlisted Hospital", destinationFacilityId: null });
    expect(resolvePcrDestinationSelection("Saved Facility", [
      { name: "Saved Facility", facility_id: "facility-1" },
    ])).toEqual({ destinationFacility: "Saved Facility", destinationFacilityId: "facility-1" });
    expect(resolvePcrDestinationSelection("No match", null)).toEqual({
      destinationFacility: "No match", destinationFacilityId: null,
    });
  });

  it("does not mark a mixed saved and unsaved entry list complete", () => {
    expect(arePcrEntriesPersisted([{ serverId: "v1" }, { id: "draft-v2" }])).toBe(false);
    expect(arePcrEntriesPersisted([{ serverId: "v1" }, { serverId: "v2" }])).toBe(true);
    expect(arePcrEntriesPersisted([])).toBe(false);
  });

  it("requires the current narrative to match the last server read-back", () => {
    expect(isPcrNarrativePersisted("  Crew arrived. ", "Crew arrived.")).toBe(true);
    expect(isPcrNarrativePersisted("Crew arrived; patient found.", "Crew arrived.")).toBe(false);
    expect(isPcrNarrativePersisted("New narrative", "")).toBe(false);
  });

  it("requires every current disposition and timeline field to match the server read-back", () => {
    const current = {
      type: "transported",
      destinationFacilityId: "facility-1",
      transferTo: "RN",
      primaryImpression: "Chest pain",
      mechanismOfInjury: "Medical",
      dispatchedAt: "14:02",
      enRouteAt: "14:04",
      onSceneAt: "14:11",
      leftSceneAt: "14:24",
    };
    const saved = {
      type: "transported",
      destinationFacilityId: "facility-1",
      transferTo: "RN",
      primaryImpression: "Chest pain",
      mechanismOfInjury: "Medical",
    };
    const times = {
      dispatchedAt: "14:02",
      enRouteAt: "14:04",
      onSceneAt: "14:11",
      leftSceneAt: "14:24",
    };

    expect(isPcrDispositionPersisted(current, saved, times)).toBe(true);

    // The UI must clear the old facility foreign key when a user types a
    // destination that is not in the tenant's saved Facilities list. The
    // earlier failing fixture changed the label but accidentally retained
    // facility-1, creating an impossible state the UI never submits.
    const freeTextSaved = { ...saved, destinationFacilityId: null };
    const unlistedDestination = { ...current, ...resolvePcrDestinationSelection("Unlisted Hospital", []) };
    const originalDestination = { ...current, ...resolvePcrDestinationSelection("Original Destination", []) };
    expect(unlistedDestination.destinationFacilityId).toBe(null);
    expect(isPcrDispositionPersisted(unlistedDestination, freeTextSaved, times, "Original Destination")).toBe(false);
    expect(isPcrDispositionPersisted(originalDestination, freeTextSaved, times, "Original Destination")).toBe(true);
    expect(isPcrDispositionPersisted({ ...current, transferTo: "Physician" }, saved, times)).toBe(false);
    expect(isPcrDispositionPersisted({ ...current, leftSceneAt: "14:30" }, saved, times)).toBe(false);
  });

  it("reports saved, device-only and remaining sections separately", () => {
    expect(summarizePcrProgress(["complete", "local", "empty", "optional"])).toEqual({
      total: 4,
      complete: 1,
      local: 1,
      optional: 1,
      remaining: 1,
    });
  });
});
