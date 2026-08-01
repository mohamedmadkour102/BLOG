import fs from "fs";
import path from "path";
import type { NovelSettings } from "@/types/novel";

const SETTINGS_PATH = path.join(process.cwd(), "content", "novel", "settings.json");

const FALLBACK: NovelSettings = {
  title: "رواية بدون عنوان",
  author: "كاتب غير معروف",
  description: "لا يوجد وصف متاح.",
  copyright: "جميع الحقوق محفوظة.",
  language: "ar",
};

export function getNovelSettings(): NovelSettings {
  try {
    const raw = fs.readFileSync(SETTINGS_PATH, "utf8");
    const data = JSON.parse(raw) as Partial<NovelSettings>;

    return {
      title: typeof data.title === "string" && data.title.trim() ? data.title.trim() : FALLBACK.title,
      author: typeof data.author === "string" && data.author.trim() ? data.author.trim() : FALLBACK.author,
      description:
        typeof data.description === "string" && data.description.trim()
          ? data.description.trim()
          : FALLBACK.description,
      copyright:
        typeof data.copyright === "string" && data.copyright.trim()
          ? data.copyright.trim()
          : FALLBACK.copyright,
      language:
        typeof data.language === "string" && data.language.trim()
          ? data.language.trim()
          : FALLBACK.language,
    };
  } catch (error) {
    console.warn("[novel] Failed to read settings.json, using fallback.", error);
    return FALLBACK;
  }
}
