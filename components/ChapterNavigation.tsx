import Link from "next/link";
import type { Chapter } from "@/types/chapter";
import { formatChapterLabel } from "@/lib/utils";

interface ChapterNavigationProps {
  previous: Chapter | null;
  next: Chapter | null;
}

export function ChapterNavigation({ previous, next }: ChapterNavigationProps) {
  return (
    <nav
      aria-label="التنقل بين الفصول"
      className="mt-12 flex flex-col gap-4 border-t border-[var(--border)] pt-8 sm:flex-row sm:items-stretch sm:justify-between"
    >
      <div className="flex-1">
        {previous ? (
          <Link
            href={`/chapters/${previous.slug}`}
            className="block rounded-md border border-[var(--border)] px-4 py-3 transition-colors hover:border-[var(--accent)] hover:bg-[var(--surface-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <span className="block text-xs text-[var(--muted)]">الفصل السابق</span>
            <span className="mt-1 block text-sm text-[var(--ink)]">
              {formatChapterLabel(previous.chapterNumber)} — {previous.title}
            </span>
          </Link>
        ) : (
          <div className="rounded-md border border-dashed border-[var(--border)] px-4 py-3 text-sm text-[var(--muted)]">
            لا يوجد فصل سابق
          </div>
        )}
      </div>

      <div className="flex-1 sm:text-left">
        {next ? (
          <Link
            href={`/chapters/${next.slug}`}
            className="block rounded-md border border-[var(--border)] px-4 py-3 transition-colors hover:border-[var(--accent)] hover:bg-[var(--surface-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:text-left"
          >
            <span className="block text-xs text-[var(--muted)]">الفصل التالي</span>
            <span className="mt-1 block text-sm text-[var(--ink)]">
              {formatChapterLabel(next.chapterNumber)} — {next.title}
            </span>
          </Link>
        ) : (
          <div className="rounded-md border border-dashed border-[var(--border)] px-4 py-3 text-sm text-[var(--muted)] sm:text-left">
            لا يوجد فصل تالٍ
          </div>
        )}
      </div>
    </nav>
  );
}
