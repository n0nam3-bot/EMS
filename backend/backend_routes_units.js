/**
 * Compatibility alias for backend/backend_routes_units.js.
 * The production Units router implementation lives at ./routes/units.routes.js.
 * Keep this file limited to a re-export until a complete dynamic/runtime
 * reference review proves the alias is no longer needed. Do not add route logic.
 */
export { default } from "./routes/units.routes.js";
