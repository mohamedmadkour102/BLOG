import { clsx, type ClassValue } from "./clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(...inputs);
}

/** Safe filename for Word export downloads */
export function sanitizeFileName(name: string): string {
  return name
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
    .replace(/\s+/g, "_")
    .trim()
    .slice(0, 80) || "رواية";
}

/** Arabic ordinal-style chapter label */
export function formatChapterLabel(chapterNumber: number): string {
  return `الفصل ${toArabicOrdinal(chapterNumber)}`;
}

function toArabicOrdinal(n: number): string {
  const map: Record<number, string> = {
    1: "الأول",
    2: "الثاني",
    3: "الثالث",
    4: "الرابع",
    5: "الخامس",
    6: "السادس",
    7: "السابع",
    8: "الثامن",
    9: "التاسع",
    10: "العاشر",
  };
  return map[n] ?? `${n}`;
}

export function formatDateISO(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}
