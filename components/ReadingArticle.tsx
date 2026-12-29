import Link from "next/link";
import { ChapterNavigation } from "@/components/ChapterNavigation";
import { ReadingBody } from "@/components/ReadingBody";
import { ReadingMode } from "@/components/ReadingMode";
import { ReadingProgress } from "@/components/ReadingProgress";
import { ReadingResume } from "@/components/ReadingResume";
import { ReadingTools } from "@/components/ReadingTools";
import { ui, type Locale } from "@/lib/i18n";
import { toReadingBlocks } from "@/lib/prose";
import { formatChapterLabel } from "@/lib/utils";
import type { Chapter } from "@/types/chapter";

interface ReadingArticleProps {
  bookTitle: string;
  bookHref: string;
  chaptersHref: string;
  basePath: string;
  current: Chapter;
  previous: Chapter | null;
  next: Chapter | null;
  index: number;
  total: number;
  locale: Locale;
}

export function ReadingArticle({
  bookTitle,
  bookHref,
  chaptersHref,
  basePath,
  current,
  previous,
  next,
  index,
  total,
  locale,
}: ReadingArticleProps) {
  const t = ui[locale];
  const label = formatChapterLabel(current.chapterNumber, locale);
  return (
    <article className="reading-root mx-auto px-4 pb-28 pt-4 sm:px-6 sm:pt-6">
      <ReadingMode />
      <ReadingResume />
      <ReadingProgress />
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link href={bookHref} className="inline-flex min-h-11 items-center text-sm text-[var(--olive)]">
          {bookTitle}
        </Link>
        <p className="text-xs text-[var(--muted)]">{t.chapterOf(index, total)}</p>
      </div>

      <header className="mb-8 text-center">
        {current.title !== label ? (
          <p className="text-sm font-medium text-[var(--gold-ink)]">{label}</p>
        ) : null}
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.45] text-[var(--ink)]">
          {current.title}
        </h1>
        <div aria-hidden className="ornament mt-4 text-xs">
          ◆
        </div>
        {locale !== "ar" ? (
          <p className="mt-5 text-sm text-[var(--muted)]">
            {current.untranslated ? t.untranslatedNote : t.translationNote}
          </p>
        ) : null}
      </header>

      <ReadingTools locale={locale} />

      <div {...(current.untranslated ? { lang: "ar", dir: "rtl" } : {})}>
        <ReadingBody blocks={toReadingBlocks(current.body)} />
      </div>

      <ChapterNavigation
        previous={previous}
        next={next}
        locale={locale}
        basePath={basePath}
        chaptersHref={chaptersHref}
      />

      <nav
        aria-label={t.chapterList}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line)] bg-[var(--paper)]/95 px-3 pt-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] backdrop-blur-md"
      >
        <div className="reading-root mx-auto grid grid-cols-3 gap-2">
          {previous ? (
            <Link
              href={`${basePath}/${previous.slug}`}
              className="flex min-h-12 items-center justify-center rounded-xl border border-[var(--line)] text-sm"
            >
              {t.previous}
            </Link>
          ) : (
            <span className="flex min-h-12 items-center justify-center rounded-xl border border-dashed border-[var(--line)] text-sm text-[var(--muted)]">
              {t.previous}
            </span>
          )}
          <Link
            href={chaptersHref}
            className="flex min-h-12 items-center justify-center rounded-xl bg-[var(--ink)] text-sm text-[var(--paper)]"
          >
            {t.chaptersTitle}
          </Link>
          {next ? (
            <Link
              href={`${basePath}/${next.slug}`}
              className="flex min-h-12 items-center justify-center rounded-xl border border-[var(--line)] text-sm"
            >
              {t.next}
            </Link>
          ) : (
            <span className="flex min-h-12 items-center justify-center rounded-xl border border-dashed border-[var(--line)] text-sm text-[var(--muted)]">
              {t.next}
            </span>
          )}
        </div>
      </nav>
    </article>
  );
}
