// backend_audit.js
// -----------------------------------------------------------------------
// The half of the audit trail that triggers cannot do. Writes are logged
// by the database itself (audit_schema.sql); a read cannot fire a trigger,
// so routes that expose protected records call auditView().
// -----------------------------------------------------------------------
import { withTenant } from "./backend_db.js";

export async function auditView(client, user, tableName, recordId, detail = {}) {
  await client.query(
    `INSERT INTO audit_log (tenant_id, actor_user_id, action, table_name, record_id, detail)
     VALUES ($1, $2, 'view', $3, $4, $5)`,
    [user.tenantId, user.userId, tableName, recordId, JSON.stringify(detail)]
  );
}

// Explicit metadata-only audit for maintenance operations on tables that
// intentionally have no automatic row-change trigger. Call inside the same
// withTenant() transaction as the write so failure rolls the whole batch back.
export async function auditChange(client, user, tableName, recordId, detail = {}) {
  await client.query(
    `INSERT INTO audit_log (tenant_id, actor_user_id, action, table_name, record_id, detail)
     VALUES ($1, $2, 'update', $3, $4, $5)`,
    [user.tenantId, user.userId, tableName, recordId, JSON.stringify(detail)]
  );
}

// A refused attempt is security-relevant in its own right: someone with
// a valid session reaching for something their role doesn't allow.
// Runs in its own transaction because the request is already being
// refused — there is no read to fail closed on.
export function auditDenied(user, detail) {
  return withTenant(user.tenantId, (client) =>
    client.query(
      `INSERT INTO audit_log (tenant_id, actor_user_id, action, table_name, record_id, detail)
       VALUES ($1, $2, 'denied', 'api', NULL, $3)`,
      [user.tenantId, user.userId, JSON.stringify(detail)]
    )
  );
}
