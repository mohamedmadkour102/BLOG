import Link from "next/link";
import type { NovelSettings } from "@/types/novel";
import { ExportWordButton } from "@/components/ExportWordButton";
import type { Chapter } from "@/types/chapter";

interface NovelHeroProps {
  novel: NovelSettings;
  chapters: Chapter[];
  firstChapterSlug?: string;
}

export function NovelHero({ novel, chapters, firstChapterSlug }: NovelHeroProps) {
  return (
    <section className="border-b border-[var(--border)] pb-12 pt-10 sm:pb-16 sm:pt-14">
      <p className="mb-3 text-sm text-[var(--muted)]">{novel.author}</p>
      <h1 className="font-[family-name:var(--font-display)] text-4xl leading-tight text-[var(--ink)] sm:text-5xl">
        {novel.title}
      </h1>
      <p className="mt-5 max-w-2xl text-base leading-8 text-[var(--muted)] sm:text-lg">
        {novel.description}
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        {firstChapterSlug ? (
          <Link
            href={`/chapters/${firstChapterSlug}`}
            className="inline-flex items-center justify-center rounded-md bg-[var(--ink)] px-5 py-2.5 text-sm font-medium text-[var(--paper)] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            ابدأ القراءة
          </Link>
        ) : (
          <span className="inline-flex items-center justify-center rounded-md bg-[var(--ink)]/40 px-5 py-2.5 text-sm text-[var(--paper)]">
            لا توجد فصول منشورة بعد
          </span>
        )}
        <ExportWordButton novel={novel} chapters={chapters} />
      </div>
    </section>
  );
}
