import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { getArabReadingChapters, type BookId } from "@/lib/books";
import { getIbrahimiChapters } from "@/lib/ibrahimi";
import type { Locale } from "@/lib/i18n";
import { cleanTranslation } from "@/lib/prose";
import { formatChapterLabel } from "@/lib/utils";
import type { Chapter } from "@/types/chapter";

/** Written by hand: the translation tool gets these short titles wrong. */
const IBRAHIMI_TITLES: Record<string, { en: string; fr: string }> = {
  muqaddima: { en: "Introduction", fr: "Introduction" },
  tamhid: { en: "Prelude", fr: "Prélude" },
  "al-maidah": { en: "The Abrahamic Table", fr: "La Table abrahamique" },
  "al-kursi": { en: "The Sacred Abrahamic Chair", fr: "Le Siège abrahamique sacré" },
  "allafahu-muhammad": {
    en: "Authored by Muhammad and by His Followers",
    fr: "Composé par Mahomet et par ses disciples",
  },
  "al-jahim": { en: "Descent into Hell", fr: "La Descente aux enfers" },
  khatima: { en: "Conclusion", fr: "Conclusion" },
};

function translatedTitle(book: BookId, locale: Exclude<Locale, "ar">, source: Chapter): string | undefined {
  return book === "arab"
    ? formatChapterLabel(source.chapterNumber, locale)
    : IBRAHIMI_TITLES[source.slug]?.[locale];
}

function sourceChapters(book: BookId): Chapter[] {
  return book === "arab" ? getArabReadingChapters() : getIbrahimiChapters();
}

function readTranslatedChapter(book: BookId, locale: Exclude<Locale, "ar">, source: Chapter): Chapter | null {
  const filePath = path.join(process.cwd(), "content", "i18n", locale, book, source.fileName);
  if (!fs.existsSync(filePath)) return null;
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    const { data, content } = matter(raw);
    const fileTitle = typeof data.title === "string" ? data.title.trim() : "";
    const title = translatedTitle(book, locale, source) || fileTitle || source.title;
    return {
      ...source,
      title,
      body: cleanTranslation(content.replace(/<!--\s*translated\s*-->/g, "").trim(), locale) || source.body,
    };
  } catch {
    return null;
  }
}

export function getLocalizedChapters(book: BookId, locale: Locale): Chapter[] {
  const chapters = sourceChapters(book);
  if (locale === "ar") return chapters;
  return chapters.map((chapter) => readTranslatedChapter(book, locale, chapter) ?? { ...chapter, untranslated: true });
}
