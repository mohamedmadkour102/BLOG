import Link from "next/link";
import { BookCover } from "@/components/BookCover";
import type { BookInfo } from "@/lib/books";
import { ui, type Locale } from "@/lib/i18n";

interface BookCardProps {
  book: BookInfo;
  chapterCount: number;
  locale: Locale;
  priority?: boolean;
}

export function BookCard({ book, chapterCount, locale, priority = false }: BookCardProps) {
  const t = ui[locale];
  return (
    <Link
      href={book.href}
      className="group flex h-full rounded-[1.4rem] border border-[var(--line)] bg-[var(--card)] p-4 shadow-[0_16px_40px_-28px_rgba(28,20,12,0.55)] transition duration-300 hover:-translate-y-0.5 hover:border-[var(--gold)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] sm:p-5"
    >
      <div className="flex w-full items-stretch gap-4 sm:gap-5">
        <BookCover book={book} priority={priority} />
        <div className="flex min-w-0 flex-1 flex-col py-1">
          <p className="text-xs font-medium tracking-[0.18em] text-[var(--gold-ink)]">{book.kicker}</p>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold leading-[1.5] text-[var(--ink)] sm:text-[1.7rem]">
            {book.title}
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">{book.subtitle}</p>
          <p className="mt-3 line-clamp-3 text-[0.92rem] leading-7 text-[var(--muted)]">
            {book.description}
          </p>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
            <span className="text-xs text-[var(--muted)]">
              {chapterCount} {chapterCount === 1 ? t.chapter : t.chapters}
            </span>
            <span className="inline-flex min-h-11 items-center rounded-full bg-[var(--ink)] px-4 text-sm font-medium text-[var(--paper)] transition group-hover:bg-[var(--olive)]">
              {t.openBook}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
