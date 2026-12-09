/**
 * Compatibility alias for backend/backend_routes_example.js.
 * The production router implementation lives at ./routes/incidents.routes.js.
 * Keep this file limited to a re-export until a complete dynamic/runtime
 * reference review proves the alias is no longer needed. Do not add route logic.
 */
export { default } from "./routes/incidents.routes.js";
