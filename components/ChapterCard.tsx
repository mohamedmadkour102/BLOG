import Link from "next/link";
import type { ChapterSummary } from "@/types/chapter";
import { ui, type Locale } from "@/lib/i18n";
import { formatChapterLabel } from "@/lib/utils";

interface ChapterCardProps {
  chapter: ChapterSummary;
  locale: Locale;
  basePath?: string;
}

export function ChapterCard({ chapter, locale, basePath = "/chapters" }: ChapterCardProps) {
  const href = `${basePath}/${chapter.slug}`;
  const t = ui[locale];
  const label = formatChapterLabel(chapter.chapterNumber, locale);

  return (
    <Link
      href={href}
      className="flex min-h-[4.6rem] items-center justify-between gap-4 border-b border-[var(--line)] px-5 py-4 transition-colors last:border-b-0 hover:bg-[var(--gold)]/10 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--gold)]"
    >
      <div className="min-w-0">
        {chapter.title !== label ? (
          <p className="text-xs font-medium text-[var(--gold-ink)]">{label}</p>
        ) : null}
        <h3 className="font-[family-name:var(--font-display)] text-[1.35rem] leading-[1.6] text-[var(--ink)]">
          {chapter.title}
        </h3>
      </div>
      <span className="shrink-0 text-sm text-[var(--olive)]">{t.read}</span>
    </Link>
  );
}
