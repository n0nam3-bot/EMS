import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Maximize2, Minimize2, Moon, Settings, Sun, X } from "lucide-react";
import { appearanceStorageKey, readAppearance, writeAppearance } from "./appearance_preferences.js";

function browserStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function readSession() {
  try {
    return JSON.parse(browserStorage()?.getItem("ems:session") || "null");
  } catch {
    return null;
  }
}

function findCallPanel(root) {
  const candidates = root.querySelectorAll(".pointer-events-auto.rounded-t-lg");
  for (const panel of candidates) {
    const title = panel.querySelector(".font-semibold.truncate");
    if (title && /^(New call intake|Edit call)$/i.test(title.textContent.trim())) {
      return { panel, header: panel.firstElementChild, title };
    }
  }
  return { panel: null, header: null, title: null };
}

export default function EMSChromeEnhancements() {
  const initialKey = useRef(appearanceStorageKey(readSession()));
  const [storageKey, setStorageKey] = useState(initialKey.current);
  const [theme, setTheme] = useState(() => readAppearance(browserStorage(), initialKey.current));
  const [storageWarning, setStorageWarning] = useState(false);
  const [settingsTarget, setSettingsTarget] = useState(null);
  const [callHeader, setCallHeader] = useState(null);
  const [callPanel, setCallPanel] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const previousOverflow = useRef("");

  // Apply the appearance at the document level so every console and shared overlay inherits it.
  useEffect(() => {
    document.documentElement.dataset.emsTheme = theme;
    document.body.dataset.emsTheme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  // App.jsx owns the shell and New Call tray. Observe only structural/text changes, then
  // mount small React portals into the live navigation and the existing call-window header.
  useEffect(() => {
    const root = document.getElementById("root");
    if (!root) return undefined;

    const scan = () => {
      const nextKey = appearanceStorageKey(readSession());
      if (nextKey !== initialKey.current) {
        initialKey.current = nextKey;
        setStorageKey(nextKey);
        setTheme(readAppearance(browserStorage(), nextKey));
      }

      const nav = root.querySelector("nav");
      setSettingsTarget((current) => current === nav ? current : nav);

      const found = findCallPanel(root);
      setCallPanel((current) => current === found.panel ? current : found.panel);
      setCallHeader((current) => current === found.header ? current : found.header);
      if (found.title) {
        found.title.style.setProperty("color", "var(--ems-call-title, #E7ECF2)", "important");
        found.title.style.setProperty("flex", "1 1 auto");
        found.title.style.setProperty("min-width", "0");
      }
    };

    scan();
    const observer = new MutationObserver(scan);
    observer.observe(root, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === storageKey) setTheme(readAppearance(browserStorage(), storageKey));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [storageKey]);

  function chooseAppearance(next) {
    const key = appearanceStorageKey(readSession());
    initialKey.current = key;
    setStorageKey(key);
    const saved = writeAppearance(browserStorage(), key, next);
    setStorageWarning(!saved);
    setTheme(next);
  }

  // Keep the existing draft/form component and its state. Only change the rendered window's
  // geometry; minimizing still uses the original tray action and never clears the draft.
  useEffect(() => {
    if (!callPanel) return undefined;
    const tray = callPanel.parentElement;
    const scroller = callPanel.querySelector(":scope > .overflow-y-auto") || callPanel.querySelector(".overflow-y-auto");

    if (expanded) {
      previousOverflow.current = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      tray?.style.setProperty("z-index", "10000", "important");
      const inset = window.matchMedia("(max-width: 640px)").matches ? "0px" : "12px";
      callPanel.style.setProperty("position", "fixed", "important");
      callPanel.style.setProperty("top", inset, "important");
      callPanel.style.setProperty("right", inset, "important");
      callPanel.style.setProperty("bottom", inset, "important");
      callPanel.style.setProperty("left", inset, "important");
      callPanel.style.setProperty("width", "auto", "important");
      callPanel.style.setProperty("height", "auto", "important");
      callPanel.style.setProperty("max-height", "none", "important");
      callPanel.style.setProperty("margin", "0", "important");
      callPanel.style.setProperty("border-radius", "12px", "important");
      callPanel.style.setProperty("z-index", "10001", "important");
      scroller?.style.setProperty("flex", "1 1 auto");
      scroller?.style.setProperty("min-height", "0");
      requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
    } else {
      tray?.style.setProperty("z-index", "40");
      ["position", "top", "right", "bottom", "left", "height", "margin", "border-radius", "z-index"].forEach((name) => callPanel.style.removeProperty(name));
      callPanel.style.setProperty("width", "min(480px, calc(100% - 16px))");
      callPanel.style.setProperty("max-height", "78vh");
      scroller?.style.removeProperty("flex");
      scroller?.style.removeProperty("min-height");
      document.body.style.overflow = previousOverflow.current;
      requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
    }

    return () => {
      if (expanded) {
        tray?.style.setProperty("z-index", "40");
        ["position", "top", "right", "bottom", "left", "height", "margin", "border-radius", "z-index"].forEach((name) => callPanel.style.removeProperty(name));
        callPanel.style.setProperty("width", "min(480px, calc(100% - 16px))");
        callPanel.style.setProperty("max-height", "78vh");
        scroller?.style.removeProperty("flex");
        scroller?.style.removeProperty("min-height");
        document.body.style.overflow = previousOverflow.current;
      }
    };
  }, [callPanel, expanded]);

  useEffect(() => {
    if (!expanded) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expanded]);

  useEffect(() => {
    if (!callPanel) setExpanded(false);
  }, [callPanel]);

  return (
    <>
      {settingsTarget && createPortal(
        <button type="button" className="ems-settings-launcher" onClick={() => setSettingsOpen(true)}>
          <Settings size={14} aria-hidden="true" />
          <span>Settings</span>
        </button>,
        settingsTarget,
      )}

      {callHeader && createPortal(
        <button
          type="button"
          className="ems-call-size-button"
          aria-label={expanded ? "Restore New Call window" : "Expand New Call window"}
          aria-expanded={expanded}
          title={expanded ? "Restore compact window" : "Expand window"}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? <Minimize2 size={17} aria-hidden="true" /> : <Maximize2 size={17} aria-hidden="true" />}
        </button>,
        callHeader,
      )}

      {settingsOpen && (
        <div className="ems-settings-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSettingsOpen(false); }}>
          <section className="ems-settings-dialog" role="dialog" aria-modal="true" aria-labelledby="ems-settings-title">
            <header className="ems-settings-header">
              <div>
                <h2 id="ems-settings-title">Settings</h2>
                <p>Personalize your EMS workspace.</p>
              </div>
              <button type="button" className="ems-settings-close" aria-label="Close settings" onClick={() => setSettingsOpen(false)}><X size={18} /></button>
            </header>
            <div className="ems-settings-section">
              <h3>Appearance</h3>
              <p className="ems-settings-description">Choose the colour style used throughout EMS.</p>
              <div className="ems-appearance-options">
                <button type="button" className={`ems-appearance-option ${theme === "dark" ? "is-selected" : ""}`} aria-pressed={theme === "dark"} onClick={() => chooseAppearance("dark")}>
                  <Moon size={19} aria-hidden="true" />
                  <span><strong>Dark mode</strong><small>Low-light workspace</small></span>
                  <span className="ems-appearance-check" aria-hidden="true">{theme === "dark" ? "✓" : ""}</span>
                </button>
                <button type="button" className={`ems-appearance-option ${theme === "light" ? "is-selected" : ""}`} aria-pressed={theme === "light"} onClick={() => chooseAppearance("light")}>
                  <Sun size={19} aria-hidden="true" />
                  <span><strong>Light mode</strong><small>Bright daytime workspace</small></span>
                  <span className="ems-appearance-check" aria-hidden="true">{theme === "light" ? "✓" : ""}</span>
                </button>
              </div>
              <p className="ems-settings-storage-note">Your choice is saved separately for your signed-in account on this browser. It is not yet synced to other devices.</p>
              {storageWarning && <p className="ems-settings-storage-warning" role="status">This browser blocked local storage, so the choice will last only until this page is closed.</p>}
            </div>
            <footer className="ems-settings-footer">
              <button type="button" className="ems-settings-done" onClick={() => setSettingsOpen(false)}>Done</button>
            </footer>
          </section>
        </div>
      )}
    </>
  );
}
