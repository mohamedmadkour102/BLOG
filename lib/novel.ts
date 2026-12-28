import fs from "fs";
import path from "path";
import type { NovelSettings } from "@/types/novel";

const SETTINGS_PATH = path.join(process.cwd(), "content", "novel", "settings.json");

const FALLBACK: NovelSettings = {
  title: "رواية بدون عنوان",
  part: "الجزء الأول",
  volumeTitle: "",
  author: "كاتب غير معروف",
  description: "لا يوجد وصف متاح.",
  copyright: "جميع الحقوق محفوظة.",
  language: "ar",
  coverImage: undefined,
};

export function getNovelSettings(): NovelSettings {
  try {
    const raw = fs.readFileSync(SETTINGS_PATH, "utf8");
    const data = JSON.parse(raw) as Partial<NovelSettings>;

    return {
      title: typeof data.title === "string" && data.title.trim() ? data.title.trim() : FALLBACK.title,
      part: typeof data.part === "string" && data.part.trim() ? data.part.trim() : FALLBACK.part,
      volumeTitle:
        typeof data.volumeTitle === "string" && data.volumeTitle.trim()
          ? data.volumeTitle.trim()
          : FALLBACK.volumeTitle,
      author: typeof data.author === "string" && data.author.trim() ? data.author.trim() : FALLBACK.author,
      description: typeof data.description === "string" ? data.description.trim() : FALLBACK.description,
      copyright:
        typeof data.copyright === "string" && data.copyright.trim()
          ? data.copyright.trim()
          : FALLBACK.copyright,
      language:
        typeof data.language === "string" && data.language.trim()
          ? data.language.trim()
          : FALLBACK.language,
      coverImage:
        typeof data.coverImage === "string" && data.coverImage.trim()
          ? data.coverImage.trim()
          : FALLBACK.coverImage,
    };
  } catch (error) {
    console.warn("[novel] Failed to read settings.json, using fallback.", error);
    return FALLBACK;
  }
}
