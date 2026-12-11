/**
 * Progress for a patient care report must distinguish editable browser state
 * from data confirmed by the server. Demo charts intentionally remain local.
 */
export function getPcrSectionStatus({
  live = false,
  hasLocalContent = false,
  isPersisted = false,
  optional = false,
} = {}) {
  if (isPersisted) return "complete";
  if (!hasLocalContent) return optional ? "optional" : "empty";
  return live ? "local" : "complete";
}


/** Detect any editable content, not just the first/primary field in a section. */
export function hasPcrContent(value) {
  if (value === null || value === undefined || value === false) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.some((entry) => hasPcrContent(entry));
  if (typeof value === "object") return Object.values(value).some((entry) => hasPcrContent(entry));
  return true;
}

/**
 * Keep a typed destination and its foreign key in sync. Typing a name that is
 * not an agency-saved facility must clear a previously selected facility ID.
 */
export function resolvePcrDestinationSelection(name, places = []) {
  const match = Array.isArray(places) ? places.find((place) => place?.name === name) : null;
  return {
    destinationFacility: name,
    destinationFacilityId: match?.facility_id || null,
  };
}

/** A section containing any unsaved entry is not fully server-persisted. */
export function arePcrEntriesPersisted(entries = []) {
  return Array.isArray(entries) && entries.length > 0 && entries.every((entry) => Boolean(entry?.serverId));
}

/** Narrative completion means the editable value still matches a server read-back. */
export function isPcrNarrativePersisted(current, persisted) {
  const currentText = typeof current === "string" ? current.trim() : "";
  const persistedText = typeof persisted === "string" ? persisted.trim() : "";
  return currentText.length > 0 && currentText === persistedText;
}

/** Disposition completion requires every currently displayed server-backed field to match. */
export function isPcrDispositionPersisted(current, persistedDisposition, persistedTimes, persistedDestinationText = "") {
  if (!current?.type || !persistedDisposition) return false;
  const same = (left, right) => (left ?? "") === (right ?? "");
  if (!same(current.type, persistedDisposition.type)) return false;
  if (!same(current.destinationFacilityId || null, persistedDisposition.destinationFacilityId || null)) return false;
  // A free-text destination is not stored by pcr_disposition. It is only
  // considered persisted when it matches the incident's server-read text.
  if (!current.destinationFacilityId && current.destinationFacility && !same(current.destinationFacility.trim(), String(persistedDestinationText || "").trim())) return false;
  if (!same(current.transferTo, persistedDisposition.transferTo)) return false;
  if (!same(current.primaryImpression, persistedDisposition.primaryImpression)) return false;
  if (!same(current.mechanismOfInjury, persistedDisposition.mechanismOfInjury)) return false;

  const timeFields = ["dispatchedAt", "enRouteAt", "onSceneAt", "leftSceneAt"];
  return timeFields.every((field) => same(current[field], persistedTimes?.[field] || ""));
}

export function summarizePcrProgress(statuses = []) {
  return statuses.reduce((summary, status) => {
    summary.total += 1;
    if (status === "complete") summary.complete += 1;
    else if (status === "local") summary.local += 1;
    else if (status === "optional") summary.optional += 1;
    else summary.remaining += 1;
    return summary;
  }, { total: 0, complete: 0, local: 0, optional: 0, remaining: 0 });
}
