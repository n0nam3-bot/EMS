import { describe, expect, it } from "vitest";
import { appearanceStorageKey, readAppearance, writeAppearance } from "../appearance_preferences.js";

function memoryStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
  };
}

describe("per-user appearance preference", () => {
  it("uses a separate storage key for each signed-in user", () => {
    expect(appearanceStorageKey({ user: { id: "user-a" } })).not.toBe(appearanceStorageKey({ user: { id: "user-b" } }));
  });

  it("falls back to dark mode when no preference is saved", () => {
    expect(readAppearance(memoryStorage(), appearanceStorageKey({ user: { id: "user-a" } }))).toBe("dark");
  });

  it("remembers light mode for that user", () => {
    const storage = memoryStorage();
    const key = appearanceStorageKey({ user: { id: "user-a" } });
    expect(writeAppearance(storage, key, "light")).toBe(true);
    expect(readAppearance(storage, key)).toBe("light");
  });

  it("degrades safely when browser storage is unavailable", () => {
    const key = "ems:appearance:user-a";
    expect(readAppearance(null, key)).toBe("dark");
    expect(writeAppearance(null, key, "light")).toBe(false);
  });

  it("does not accept unknown appearance values", () => {
    expect(() => writeAppearance(memoryStorage(), "ems:appearance:test", "blue")).toThrow(TypeError);
  });
});
