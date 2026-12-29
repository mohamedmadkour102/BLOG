export type ReadScale = "sm" | "md" | "lg";
export type ReadLeading = "tight" | "normal" | "loose";
export type ReadWidth = "narrow" | "normal" | "wide";

export interface ReadingPrefs {
  scale: ReadScale;
  leading: ReadLeading;
  width: ReadWidth;
}

export const READING_PREFS_KEY = "blog-read-prefs";

export const DEFAULT_READING_PREFS: ReadingPrefs = {
  scale: "md",
  leading: "normal",
  width: "normal",
};

export function isReadingPrefs(value: unknown): value is ReadingPrefs {
  if (!value || typeof value !== "object") return false;
  const prefs = value as Partial<ReadingPrefs>;
  return (
    (prefs.scale === "sm" || prefs.scale === "md" || prefs.scale === "lg") &&
    (prefs.leading === "tight" || prefs.leading === "normal" || prefs.leading === "loose") &&
    (prefs.width === "narrow" || prefs.width === "normal" || prefs.width === "wide")
  );
}

export function applyReadingPrefs(prefs: ReadingPrefs) {
  const root = document.documentElement;
  root.dataset.readScale = prefs.scale;
  root.dataset.readLeading = prefs.leading;
  root.dataset.readWidth = prefs.width;
}
