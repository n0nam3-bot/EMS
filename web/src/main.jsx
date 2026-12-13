import "./storage-shim.js";
import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./appearance.css";
import "./appearance_light_fixes.css";
import "./map_legend_theme_fix.css";
import "./appearance_tokens.css";
import App from "./App.jsx";
import EMSChromeEnhancements from "./EMSChromeEnhancements.jsx";
import DispatchReliability from "./DispatchReliability.jsx";
import { installDispatchReliability } from "./dispatch_reliability.js";
// Install before React mounts so the first Dispatch polling cycle is observed.
if (typeof window !== "undefined") installDispatchReliability(window);
function EMSRoot() {
  return <><App /><EMSChromeEnhancements /><DispatchReliability /></>;
}
createRoot(document.getElementById("root")).render(<EMSRoot />);
