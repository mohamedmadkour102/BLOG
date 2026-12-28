import Link from "next/link";
import type { Chapter } from "@/types/chapter";
import { ui, type Locale } from "@/lib/i18n";
import { formatChapterLabel } from "@/lib/utils";

interface ChapterNavigationProps {
  previous: Chapter | null;
  next: Chapter | null;
  locale: Locale;
  basePath?: string;
  chaptersHref?: string;
}

export function ChapterNavigation({
  previous,
  next,
  locale,
  basePath = "/chapters",
  chaptersHref,
}: ChapterNavigationProps) {
  const t = ui[locale];
  return (
    <nav aria-label={t.chapterList} className="mt-10 grid grid-cols-2 gap-3">
      {previous ? (
        <Link
          href={`${basePath}/${previous.slug}`}
          className="flex min-h-16 flex-col justify-center rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
        >
          <span className="text-[0.7rem] text-[var(--muted)]">{t.previous}</span>
          <span className="mt-1 line-clamp-2 text-sm text-[var(--ink)]">
            {formatChapterLabel(previous.chapterNumber, locale)}
          </span>
        </Link>
      ) : (
        <div className="flex min-h-16 items-center rounded-2xl border border-dashed border-[var(--line)] px-4 text-sm text-[var(--muted)]">
          {t.startOfBook}
        </div>
      )}

      {next ? (
        <Link
          href={`${basePath}/${next.slug}`}
          className="flex min-h-16 flex-col justify-center rounded-2xl bg-[var(--ink)] px-4 py-3 text-[var(--paper)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
        >
          <span className="text-[0.7rem] text-[var(--paper)]/70">{t.next}</span>
          <span className="mt-1 line-clamp-2 text-sm">{formatChapterLabel(next.chapterNumber, locale)}</span>
        </Link>
      ) : (
        <div className="flex min-h-16 items-center justify-end rounded-2xl border border-dashed border-[var(--line)] px-4 text-sm text-[var(--muted)]">
          {t.endOfBook}
        </div>
      )}

      {chaptersHref ? (
        <Link
          href={chaptersHref}
          className="col-span-2 flex min-h-12 items-center justify-center rounded-2xl border border-[var(--line)] text-sm text-[var(--olive)]"
        >
          {t.chapterList}
        </Link>
      ) : null}
    </nav>
  );
}
