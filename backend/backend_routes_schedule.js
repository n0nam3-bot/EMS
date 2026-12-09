/**
 * Compatibility alias for backend/backend_routes_schedule.js.
 * The canonical Schedule router implementation lives at ./routes/schedule.routes.js.
 * Keep this file limited to a re-export until a complete dynamic/runtime
 * reference review proves the alias is no longer needed. Do not add route logic.
 */
export { default } from "./routes/schedule.routes.js";
