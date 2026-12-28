import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type { Chapter, ChapterFrontMatter } from "@/types/chapter";
import type { NovelSettings } from "@/types/novel";

const ROOT = path.join(process.cwd(), "content", "ibrahimi");
const SETTINGS_PATH = path.join(ROOT, "settings.json");
const CHAPTERS_DIR = path.join(ROOT, "chapters");

const FALLBACK: NovelSettings = {
  title: "الكرسي الإبراهيمي المقدس",
  part: "",
  volumeTitle: "",
  author: "أحمد مدكور",
  description: "",
  copyright: "جميع الحقوق محفوظة للمؤلف أحمد مدكور.",
  language: "ar",
};

export function getIbrahimiSettings(): NovelSettings {
  try {
    const data = JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf8")) as Partial<NovelSettings>;
    return {
      title: data.title?.trim() || FALLBACK.title,
      part: data.part?.trim() || "",
      volumeTitle: data.volumeTitle?.trim() || "",
      author: data.author?.trim() || FALLBACK.author,
      description: data.description?.trim() || "",
      copyright: data.copyright?.trim() || FALLBACK.copyright,
      language: data.language?.trim() || "ar",
      coverImage: typeof data.coverImage === "string" && data.coverImage.trim() ? data.coverImage.trim() : undefined,
    };
  } catch {
    return FALLBACK;
  }
}

function parseFrontMatter(data: Record<string, unknown>): ChapterFrontMatter | null {
  const title = data.title;
  const slug = data.slug;
  const chapterNumber = data.chapterNumber;
  const published = data.published;
  if (typeof title !== "string" || !title.trim()) return null;
  if (typeof slug !== "string" || !slug.trim()) return null;
  if (typeof chapterNumber !== "number" || chapterNumber < 1) return null;
  if (typeof published !== "boolean") return null;
  return { title: title.trim(), slug: slug.trim(), chapterNumber, published };
}

export function getIbrahimiChapters(): Chapter[] {
  if (!fs.existsSync(CHAPTERS_DIR)) return [];
  const chapters: Chapter[] = [];
  const seenNumbers = new Set<number>();
  const seenSlugs = new Set<string>();
  for (const fileName of fs.readdirSync(CHAPTERS_DIR).filter((f) => f.endsWith(".md"))) {
    const raw = fs.readFileSync(path.join(CHAPTERS_DIR, fileName), "utf8");
    const { data, content } = matter(raw);
    const front = parseFrontMatter(data as Record<string, unknown>);
    if (!front || !front.published) continue;
    if (seenNumbers.has(front.chapterNumber) || seenSlugs.has(front.slug)) continue;
    seenNumbers.add(front.chapterNumber);
    seenSlugs.add(front.slug);
    chapters.push({ ...front, body: content.trim(), fileName });
  }
  return chapters.sort((a, b) => a.chapterNumber - b.chapterNumber);
}

export function getIbrahimiChapter(slug: string): Chapter | undefined {
  return getIbrahimiChapters().find((c) => c.slug === slug);
}

export function getIbrahimiAdjacent(slug: string): {
  previous: Chapter | null;
  next: Chapter | null;
  current: Chapter | undefined;
} {
  const published = getIbrahimiChapters();
  const index = published.findIndex((c) => c.slug === slug);
  if (index === -1) return { previous: null, next: null, current: undefined };
  return {
    current: published[index],
    previous: index > 0 ? published[index - 1] : null,
    next: index < published.length - 1 ? published[index + 1] : null,
  };
}
