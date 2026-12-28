import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type { Chapter, ChapterFrontMatter } from "@/types/chapter";

export type ChapterEdition = "original" | "edited";

const EDITION_DIRS: Record<ChapterEdition, string> = {
  original: path.join(process.cwd(), "content", "chapters"),
  edited: path.join(process.cwd(), "content", "chapters-edited"),
};

export function editionBasePath(edition: ChapterEdition): string {
  return edition === "edited" ? "/edited/chapters" : "/chapters";
}

function parseFrontMatter(data: Record<string, unknown>): ChapterFrontMatter | null {
  const title = data.title;
  const slug = data.slug;
  const chapterNumber = data.chapterNumber;
  const published = data.published;

  if (typeof title !== "string" || title.trim().length === 0) return null;
  if (typeof slug !== "string" || slug.trim().length === 0) return null;
  if (typeof chapterNumber !== "number" || !Number.isInteger(chapterNumber) || chapterNumber < 1) {
    return null;
  }
  if (typeof published !== "boolean") return null;

  return {
    title: title.trim(),
    slug: slug.trim(),
    chapterNumber,
    published,
  };
}

function parseChapterFile(dir: string, fileName: string): Chapter | null {
  try {
    const fullPath = path.join(dir, fileName);
    const raw = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(raw);
    const frontMatter = parseFrontMatter(data as Record<string, unknown>);

    if (!frontMatter) {
      console.warn(`[chapters] Invalid front matter in ${fileName}, skipping.`);
      return null;
    }

    return {
      ...frontMatter,
      body: content.trim(),
      fileName,
    };
  } catch (error) {
    console.warn(`[chapters] Failed to parse ${fileName}:`, error);
    return null;
  }
}

function readAllChapterFiles(edition: ChapterEdition = "original"): Chapter[] {
  const dir = EDITION_DIRS[edition];
  if (!fs.existsSync(dir)) {
    return [];
  }

  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));

  const chapters: Chapter[] = [];
  const seenNumbers = new Set<number>();
  const seenSlugs = new Set<string>();

  for (const file of files) {
    const chapter = parseChapterFile(dir, file);
    if (!chapter) continue;

    if (seenNumbers.has(chapter.chapterNumber)) {
      console.warn(
        `[chapters] Duplicate chapterNumber ${chapter.chapterNumber} in ${file}, skipping.`,
      );
      continue;
    }

    if (seenSlugs.has(chapter.slug)) {
      console.warn(`[chapters] Duplicate slug "${chapter.slug}" in ${file}, skipping.`);
      continue;
    }

    seenNumbers.add(chapter.chapterNumber);
    seenSlugs.add(chapter.slug);
    chapters.push(chapter);
  }

  return chapters.sort((a, b) => a.chapterNumber - b.chapterNumber);
}

/** All chapters including unpublished (for CMS awareness / admin tooling) */
export function getAllChapters(edition: ChapterEdition = "original"): Chapter[] {
  return readAllChapterFiles(edition);
}

/** Published chapters only, sorted by chapterNumber ascending */
export function getPublishedChapters(edition: ChapterEdition = "original"): Chapter[] {
  return readAllChapterFiles(edition).filter((c) => c.published);
}

export function getChapterBySlug(
  slug: string,
  edition: ChapterEdition = "original",
): Chapter | undefined {
  return getPublishedChapters(edition).find((c) => c.slug === slug);
}

export function getAdjacentChapters(
  slug: string,
  edition: ChapterEdition = "original",
): {
  previous: Chapter | null;
  next: Chapter | null;
  current: Chapter | undefined;
} {
  const published = getPublishedChapters(edition);
  const index = published.findIndex((c) => c.slug === slug);

  if (index === -1) {
    return { previous: null, next: null, current: undefined };
  }

  return {
    current: published[index],
    previous: index > 0 ? published[index - 1] : null,
    next: index < published.length - 1 ? published[index + 1] : null,
  };
}

export function getPublishedChapterSlugs(edition: ChapterEdition = "original"): string[] {
  return getPublishedChapters(edition).map((c) => c.slug);
}
