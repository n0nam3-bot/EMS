// Clinical capability is recorded incident data. Dispatch priority controls urgency
// and response targets; it must never be used to invent the level of care needed.
export const DISPATCH_CAPABILITIES = Object.freeze(["BLS", "ALS", "CCT"]);
const DISPATCH_CAPABILITY_SET = new Set(DISPATCH_CAPABILITIES);

export function normalizeCapabilityNeeded(value) {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toUpperCase();
  return DISPATCH_CAPABILITY_SET.has(normalized) ? normalized : null;
}

export function normalizeIncidentCapability(apiIncident) {
  return normalizeCapabilityNeeded(apiIncident?.capability_needed);
}

export function hasRecordedCapability(value) {
  return typeof value === "string" && DISPATCH_CAPABILITY_SET.has(value);
}

export function capabilityNeededLabel(value) {
  return hasRecordedCapability(value) ? value : "CARE LEVEL NOT RECORDED";
}

function meetsLevel(unit, need) {
  return need === "BLS"
    || (need === "ALS" && (unit.capability === "ALS" || unit.capability === "CCT"))
    || (need === "CCT" && unit.capability === "CCT");
}

// A recommendation is an advisory suggestion, never an assignment. Without a
// valid recorded clinical capability, do not build a pool or suggest a unit.
// `nearestOf` is supplied by Dispatch Console so existing distance ranking stays
// shared with the map implementation and this matching logic remains unit-testable.
export function getRecommendation(incident, units, nearestOf) {
  if (!hasRecordedCapability(incident?.capabilityNeeded)) return null;
  if (!Array.isArray(units) || typeof nearestOf !== "function") return null;

  const crewed = units.filter((unit) => Array.isArray(unit.crew) && unit.crew.length > 0);
  const free = crewed.filter((unit) => unit.status === "available");
  const exact = free.filter((unit) => meetsLevel(unit, incident.capabilityNeeded));
  const pool = exact.length > 0 ? exact : free;
  const best = nearestOf(pool, incident);
  const finishing = nearestOf(
    crewed.filter((unit) => unit.status === "at_destination" && meetsLevel(unit, incident.capabilityNeeded)),
    incident,
  );
  const soon = finishing && (!best || (finishing.miles != null && best.miles != null && finishing.miles + 0.5 < best.miles))
    ? finishing
    : null;
  if (!best && !soon) return null;

  const hasPrimary = Array.isArray(incident.assignedUnits)
    && incident.assignedUnits.some((assignment) => assignment.role === "primary");
  let role = "support";
  if (!hasPrimary) {
    role = "primary";
  } else if (best && incident.capabilityNeeded === "ALS" && best.unit.capability === "ALS") {
    const primaryAssignment = incident.assignedUnits.find((assignment) => assignment.role === "primary");
    const primaryUnit = units.find((unit) => unit.id === primaryAssignment?.unitId);
    if (primaryUnit && primaryUnit.capability === "BLS") role = "als_intercept";
  }

  return { best, soon, isMismatch: Boolean(best) && pool !== exact, role };
}
