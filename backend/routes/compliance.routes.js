// routes/compliance.routes.js
// -----------------------------------------------------------------------
// Covers the Certs & Fleet compliance views and the read-only PCR Review
// list. PCR Review exposes open charts and their completeness results;
// approving or flagging a chart is not implemented.
// Investigations remains unavailable because no backing table exists in
// the project's schema. Do not present mock investigation data as live.
// -----------------------------------------------------------------------

import express from "express";
import { withTenant } from "../backend_db.js";
import { requireAuth, requireRole } from "../backend_auth.js";
import { auditView } from "../backend_audit.js";

const router = express.Router();
router.use(requireAuth);

// All certifications, or one person's with ?crewMemberId= (so a long roster doesn't load them all).
router.get("/certifications", async (req, res) => {
  const one = /^[0-9a-f-]{36}$/i.test(String(req.query.crewMemberId ?? "")) ? req.query.crewMemberId : null;
  const result = await withTenant(req.user.tenantId, (client) =>
    client.query(`
      SELECT
        c.certification_id, cm.crew_member_id, cm.first_name, cm.last_name,
        ct.code AS cert_type, c.expires_on,
        (c.expires_on - CURRENT_DATE) AS days_until_expiry
      FROM certifications c
      JOIN crew_members cm ON cm.crew_member_id = c.crew_member_id
      JOIN certification_types ct ON ct.certification_type_id = c.certification_type_id
      WHERE ($1::uuid IS NULL OR c.crew_member_id = $1::uuid)
      ORDER BY c.expires_on ASC
    `, [one])
  );
  res.json(result.rows);
});

router.get("/vehicles", async (req, res) => {
  const result = await withTenant(req.user.tenantId, (client) =>
    client.query(`
      SELECT fleet_vehicle_id AS vehicle_id, vehicle_number AS unit_designation, next_inspection_due,
        (next_inspection_due - CURRENT_DATE) AS days_until_due
      FROM fleet_vehicles WHERE retired_at IS NULL
      ORDER BY next_inspection_due ASC NULLS LAST
    `)
  );
  res.json(result.rows);
});

// Reading charts is itself logged. Approve/flag actions are intentionally absent.
const REVIEWERS = requireRole("qa_qi", "compliance_officer", "read_only_auditor");
router.get("/pcr-review", REVIEWERS, async (req, res) => {
  const rows = await withTenant(req.user.tenantId, async (client) => {
    const r = await client.query(`
      SELECT p.pcr_id, p.created_at, i.scene_address, i.priority,
             completeness.passed, completeness.total, completeness.failed
      FROM patient_care_records p JOIN incidents i ON i.incident_id = p.incident_id
      LEFT JOIN LATERAL (
        SELECT
          count(*) FILTER (WHERE check_result.passed) AS passed,
          count(*) AS total,
          COALESCE(
            array_agg(check_result.check_name) FILTER (WHERE NOT check_result.passed),
            '{}'
          ) AS failed
        FROM pcr_completeness_check(p.pcr_id) AS check_result
      ) AS completeness ON TRUE
      WHERE p.finalized_at IS NULL AND p.status IN ('submitted', 'reopened')
      ORDER BY p.created_at DESC LIMIT 100`);
    await auditView(client, req.user, "patient_care_records", null, { list: true });
    return r.rows;
  });
  res.json(rows);
});

export default router;

// =====================================================================
// Still not implemented:
//   - PCR Review approval/flagging actions. The read-only endpoint above
//     intentionally does not write chart state.
//   - Investigations. This requires a reviewed schema/table and tenant
//     isolation migration before any API route or live UI is possible.
// =====================================================================
