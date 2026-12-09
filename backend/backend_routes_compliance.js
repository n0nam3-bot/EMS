/**
 * Compatibility alias for backend/backend_routes_compliance.js.
 * The production Compliance router implementation lives at ./routes/compliance.routes.js.
 * Keep this file limited to a re-export until a complete dynamic/runtime
 * reference review proves the alias is no longer needed. Do not add route logic.
 */
export { default } from "./routes/compliance.routes.js";
