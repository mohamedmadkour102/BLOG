import Link from "next/link";
import type { ChapterSummary } from "@/types/chapter";
import { formatChapterLabel } from "@/lib/utils";

interface ChapterCardProps {
  chapter: ChapterSummary;
}

export function ChapterCard({ chapter }: ChapterCardProps) {
  return (
    <article className="group border-b border-[var(--border)] py-5 transition-colors last:border-b-0">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <p className="mb-1 text-xs tracking-wide text-[var(--muted)]">
            {formatChapterLabel(chapter.chapterNumber)}
          </p>
          <h3 className="font-[family-name:var(--font-display)] text-lg text-[var(--ink)] transition-colors group-hover:text-[var(--accent)] sm:text-xl">
            <Link href={`/chapters/${chapter.slug}`} className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">
              {chapter.title}
            </Link>
          </h3>
        </div>
        <Link
          href={`/chapters/${chapter.slug}`}
          className="shrink-0 text-sm text-[var(--accent)] underline-offset-4 transition-colors hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          قراءة الفصل
        </Link>
      </div>
    </article>
  );
}
