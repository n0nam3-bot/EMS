import "./storage-shim.js";
import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./appearance.css";
import App from "./App.jsx";
import EMSChromeEnhancements from "./EMSChromeEnhancements.jsx";

function EMSRoot() {
  return <><App /><EMSChromeEnhancements /></>;
}

createRoot(document.getElementById("root")).render(<EMSRoot />);
