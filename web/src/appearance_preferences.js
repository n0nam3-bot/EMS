export const APPEARANCE_STORAGE_PREFIX = "ems:appearance:";

export function appearanceStorageKey(session) {
  const identity = session?.user?.id || session?.user?.email || session?.user?.name || "guest";
  return `${APPEARANCE_STORAGE_PREFIX}${encodeURIComponent(String(identity).trim().toLowerCase())}`;
}

export function readAppearance(storage, key) {
  try {
    return storage && storage.getItem(key) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function writeAppearance(storage, key, appearance) {
  if (appearance !== "dark" && appearance !== "light") {
    throw new TypeError("Appearance must be 'dark' or 'light'.");
  }
  if (!storage) return false;
  try {
    storage.setItem(key, appearance);
    return true;
  } catch {
    return false;
  }
}
