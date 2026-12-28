import type { Metadata } from "next";
import { AuthorPortrait } from "@/components/AuthorPortrait";
import { BookCard } from "@/components/BookCard";
import { getArabBook, getAuthorName, getBookChapters, getIbrahimiBook } from "@/lib/books";
import { ui } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export const metadata: Metadata = {
  title: "الكتب",
};

export default async function HomePage() {
  const locale = await getLocale();
  const t = ui[locale];
  const author = getAuthorName(locale);
  const arab = getArabBook(locale);
  const ibrahimi = getIbrahimiBook(locale);

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <section className="text-center">
        <AuthorPortrait name={author} />
        <p className="mt-9 text-sm font-medium tracking-[0.2em] text-[var(--gold-ink)]">{t.blogKicker}</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-[2.6rem] font-bold leading-[1.35] text-[var(--ink)] sm:text-6xl sm:leading-[1.35]">
          {author}
        </h1>
        <div aria-hidden className="ornament mt-3 text-xs">
          ◆
        </div>
        <p className="mx-auto mt-4 max-w-md text-[1.02rem] leading-8 text-[var(--muted)]">{t.homeLead}</p>
      </section>

      <section className="mt-10 grid gap-5 md:grid-cols-2" aria-label={t.books}>
        <BookCard book={arab} chapterCount={getBookChapters("arab").length} locale={locale} priority />
        <BookCard book={ibrahimi} chapterCount={getBookChapters("ibrahimi").length} locale={locale} />
      </section>
    </div>
  );
}
