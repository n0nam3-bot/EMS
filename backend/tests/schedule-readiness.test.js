import { test } from "node:test";
import assert from "node:assert/strict";
import { scheduleUnitEligibilityProblem } from "../schedule_eligibility.js";

const unitId = "aaaaaaaa-1111-4111-8111-111111111111";
const crewMemberId = "aaaaaaaa-1111-4111-8111-222222222222";
const startsAt = new Date("2027-04-18T16:00:00.000Z");
const endsAt = new Date("2027-04-19T00:00:00.000Z");

function fakeClient({ unitRows = [{ capability_level: "ALS", unit_designation: "Demo Medic 4" }], certificationRows = [{ ok: 1 }] } = {}) {
  const calls = [];
  return {
    calls,
    async query(sql, values) {
      calls.push({ sql, values });
      if (sql.includes("FROM units u JOIN vehicles")) return { rows: unitRows };
      if (sql.includes("FROM certifications ce")) return { rows: certificationRows };
      throw new Error(`Unexpected SQL in schedule eligibility test: ${sql}`);
    },
  };
}

test("schedule unit readiness allows shifts without a unit and does not query the database", async () => {
  const db = fakeClient();
  const result = await scheduleUnitEligibilityProblem(db, {
    unitId: null, crewMemberId, fieldLevel: "paramedic", fullName: "Demo Paramedic", startsAt, endsAt,
  });
  assert.equal(result, null);
  assert.equal(db.calls.length, 0);
});

test("schedule unit readiness rejects missing or retired units", async () => {
  const db = fakeClient({ unitRows: [] });
  const result = await scheduleUnitEligibilityProblem(db, {
    unitId, crewMemberId, fieldLevel: "emt", fullName: "Demo EMT", startsAt, endsAt,
  });
  assert.deepEqual(result, { status: 404, message: "Unit not found or retired" });
  assert.equal(db.calls.length, 1);
});

test("ALS paramedic scheduling requires certification through the final occupied shift date", async () => {
  const db = fakeClient();
  const result = await scheduleUnitEligibilityProblem(db, {
    unitId, crewMemberId, fieldLevel: "paramedic", fullName: "Demo Paramedic", startsAt, endsAt,
  });
  assert.equal(result, null);
  const certQuery = db.calls.find((call) => call.sql.includes("FROM certifications ce"));
  assert.ok(certQuery, "ALS paramedic assignments must query certifications");
  assert.match(certQuery.sql, /ce\.issued_on\s*<=\s*\(\$2::timestamptz\)::date/);
  assert.match(certQuery.sql, /ce\.expires_on\s*>=\s*\(\(\$3::timestamptz\s*-\s*interval '1 microsecond'\)::date\)/);
  assert.deepEqual(certQuery.values, [crewMemberId, startsAt, endsAt]);
});

test("missing, expired, or not-yet-valid ALS certification blocks the scheduled paramedic assignment", async () => {
  const db = fakeClient({ certificationRows: [] });
  const result = await scheduleUnitEligibilityProblem(db, {
    unitId, crewMemberId, fieldLevel: "paramedic", fullName: "Demo Paramedic", startsAt, endsAt,
  });
  assert.equal(result?.status, 409);
  assert.match(result?.message || "", /valid for the full scheduled shift/);
});

test("BLS units and non-paramedic ALS crew do not acquire a new paramedic credential requirement", async () => {
  const blsDb = fakeClient({ unitRows: [{ capability_level: "BLS", unit_designation: "Demo BLS 2" }], certificationRows: [] });
  assert.equal(await scheduleUnitEligibilityProblem(blsDb, {
    unitId, crewMemberId, fieldLevel: "paramedic", fullName: "Demo Paramedic", startsAt, endsAt,
  }), null);
  assert.equal(blsDb.calls.some((call) => call.sql.includes("FROM certifications ce")), false);

  const alsDb = fakeClient({ certificationRows: [] });
  assert.equal(await scheduleUnitEligibilityProblem(alsDb, {
    unitId, crewMemberId, fieldLevel: "emt", fullName: "Demo EMT", startsAt, endsAt,
  }), null);
  assert.equal(alsDb.calls.some((call) => call.sql.includes("FROM certifications ce")), false);
});
