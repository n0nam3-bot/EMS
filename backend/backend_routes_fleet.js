/**
 * Compatibility alias for backend/backend_routes_fleet.js.
 * The production Fleet router implementation lives at ./routes/fleet.routes.js.
 * Keep this file limited to a re-export until a complete dynamic/runtime
 * reference review proves the alias is no longer needed. Do not add route logic.
 */
export { default } from "./routes/fleet.routes.js";
