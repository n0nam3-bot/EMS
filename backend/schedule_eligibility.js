// Shared eligibility checks for future crew/unit schedule assignments.
// Live OPS placement retains its existing current-date enforcement path.
// All queries run on the caller's withTenant transaction/client.
export async function scheduleUnitEligibilityProblem(c, { unitId, crewMemberId, fieldLevel, fullName, startsAt, endsAt }) {
  if (!unitId) return null;
  const unit = (await c.query(
    `SELECT v.capability_level, v.unit_designation
       FROM units u JOIN vehicles v ON v.vehicle_id = u.vehicle_id
      WHERE u.unit_id = $1 AND u.retired_at IS NULL
      FOR UPDATE OF u`,
    [unitId],
  )).rows[0];
  if (!unit) return { status: 404, message: "Unit not found or retired" };
  if (unit.capability_level === "ALS" && fieldLevel === "paramedic") {
    const certification = await c.query(
      `SELECT 1
         FROM certifications ce
         JOIN certification_types ct ON ct.certification_type_id = ce.certification_type_id
        WHERE ce.crew_member_id = $1
          AND ct.required_for_capability = 'ALS'
          AND ce.issued_on <= ($2::timestamptz)::date
          AND ce.expires_on >= (($3::timestamptz - interval '1 microsecond')::date)
        LIMIT 1`,
      [crewMemberId, startsAt, endsAt],
    );
    if (!certification.rows.length) {
      return {
        status: 409,
        message: `${fullName} is a paramedic without an ALS-level certification valid for the full scheduled shift for ${unit.unit_designation}. Add or renew their certification first.`,
      };
    }
  }
  return null;
}
