/**
 * Add metadata-only audit coverage for current crew assignments and scheduled shifts.
 * The existing audit_row_change() function records tenant, actor, action, table,
 * record id and changed column names; it never copies row values into audit_log.
 */
export const UPGRADE_STAFFING_AUDIT_SQL = `
DO $$
DECLARE
    assignments_table REGCLASS := to_regclass('public.unit_crew_assignments');
    shifts_table REGCLASS := to_regclass('public.shifts');
    audit_function REGPROCEDURE := to_regprocedure('public.audit_row_change()');
BEGIN
    IF assignments_table IS NULL THEN
        RAISE EXCEPTION 'Staffing audit upgrade requires public.unit_crew_assignments';
    END IF;
    IF shifts_table IS NULL THEN
        RAISE EXCEPTION 'Staffing audit upgrade requires public.shifts';
    END IF;
    IF audit_function IS NULL THEN
        RAISE EXCEPTION 'Staffing audit upgrade requires public.audit_row_change()';
    END IF;

    IF EXISTS (
        SELECT 1 FROM pg_trigger
        WHERE tgrelid = assignments_table::oid
          AND tgname = 'trg_audit_unit_crew_assignments'
          AND NOT tgisinternal
    ) THEN
        IF NOT EXISTS (
            SELECT 1 FROM pg_trigger
            WHERE tgrelid = assignments_table::oid
              AND tgname = 'trg_audit_unit_crew_assignments'
              AND NOT tgisinternal
              AND tgfoid = audit_function::oid
              AND tgtype = 29
              AND tgargs = decode('61737369676e6d656e745f696400','hex')
        ) THEN
            RAISE EXCEPTION 'Existing trg_audit_unit_crew_assignments has an unexpected implementation';
        END IF;
    ELSE
        EXECUTE 'CREATE TRIGGER trg_audit_unit_crew_assignments
            AFTER INSERT OR UPDATE OR DELETE ON public.unit_crew_assignments
            FOR EACH ROW EXECUTE FUNCTION public.audit_row_change(''assignment_id'')';
    END IF;

    IF EXISTS (
        SELECT 1 FROM pg_trigger
        WHERE tgrelid = shifts_table::oid
          AND tgname = 'trg_audit_shifts'
          AND NOT tgisinternal
    ) THEN
        IF NOT EXISTS (
            SELECT 1 FROM pg_trigger
            WHERE tgrelid = shifts_table::oid
              AND tgname = 'trg_audit_shifts'
              AND NOT tgisinternal
              AND tgfoid = audit_function::oid
              AND tgtype = 29
              AND tgargs = decode('73686966745f696400','hex')
        ) THEN
            RAISE EXCEPTION 'Existing trg_audit_shifts has an unexpected implementation';
        END IF;
    ELSE
        EXECUTE 'CREATE TRIGGER trg_audit_shifts
            AFTER INSERT OR UPDATE OR DELETE ON public.shifts
            FOR EACH ROW EXECUTE FUNCTION public.audit_row_change(''shift_id'')';
    END IF;
END;
$$;
`;
