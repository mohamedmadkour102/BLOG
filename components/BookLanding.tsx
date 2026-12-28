import Link from "next/link";
import { BookCover } from "@/components/BookCover";
import { ChapterCard } from "@/components/ChapterCard";
import type { BookInfo } from "@/lib/books";
import { ui, type Locale } from "@/lib/i18n";
import type { ChapterSummary } from "@/types/chapter";

interface BookLandingProps {
  book: BookInfo;
  chapters: ChapterSummary[];
  locale: Locale;
}

export function BookLanding({ book, chapters, locale }: BookLandingProps) {
  const first = chapters[0];
  const t = ui[locale];

  return (
    <div className="mx-auto max-w-3xl px-4 pb-12 pt-6 sm:px-6 sm:pt-10">
      <section className="text-center">
        <BookCover book={book} priority size="hero" />
        <p className="mt-6 text-sm font-medium tracking-[0.2em] text-[var(--gold-ink)]">{book.kicker}</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.4] text-[var(--ink)] sm:text-5xl sm:leading-[1.4]">
          {book.title}
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">{book.subtitle}</p>
        <p className="mt-5 text-base text-[var(--ink)]">{book.author}</p>
        <div className="mt-6 flex flex-col items-center gap-3">
          {first ? (
            <Link
              href={book.chapterHref(first.slug)}
              className="inline-flex min-h-12 min-w-[12rem] items-center justify-center rounded-full bg-[var(--ink)] px-7 text-base font-medium text-[var(--paper)] transition hover:bg-[var(--gold)] hover:text-[#1b1612]"
            >
              {t.startReading}
            </Link>
          ) : (
            <p className="text-[var(--muted)]">{t.noChapters}</p>
          )}
          <a href="#chapters" className="inline-flex min-h-11 items-center text-sm text-[var(--olive)]">
            {t.showChapters}
          </a>
        </div>
        <p className="mx-auto mt-5 max-w-md text-[0.95rem] leading-8 text-[var(--muted)]">
          {book.description}
        </p>
      </section>

      <section id="chapters" className="mt-12 scroll-mt-20" aria-labelledby="chapters-heading">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 id="chapters-heading" className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--ink)]">
            {t.chaptersTitle}
          </h2>
          <p className="text-sm text-[var(--muted)]">
            {chapters.length} {chapters.length === 1 ? t.chapter : t.chapters}
          </p>
        </div>
        <div className="rounded-[1.3rem] border border-[var(--line)] overflow-hidden bg-[var(--card)]">
          {chapters.map((chapter) => (
            <ChapterCard
              key={chapter.slug}
              locale={locale}
              basePath={book.chaptersHref}
              chapter={{
                title: chapter.title,
                slug: chapter.slug,
                chapterNumber: chapter.chapterNumber,
              }}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
