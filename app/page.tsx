import type { Metadata } from "next";
import { AuthorBio } from "@/components/AuthorBio";
import { BookCard } from "@/components/BookCard";
import { ProfileHeader } from "@/components/ProfileHeader";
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
    <div className="pb-16">
      <ProfileHeader name={author} kicker={t.blogKicker}>
        <AuthorBio copy={t} collapsed />
        <div aria-hidden className="ornament mt-4 text-xs">
          ◆
        </div>
        <p className="mt-3 flex flex-col justify-center gap-x-12 font-[family-name:var(--font-display)] text-lg leading-[1.8] text-[var(--ink)] sm:text-xl md:flex-row lg:text-2xl">
          <span>{t.verse[0]}</span>
          <span>{t.verse[1]}</span>
        </p>
      </ProfileHeader>

      <section className="mx-auto mt-10 grid max-w-5xl gap-5 px-4 sm:px-6 md:grid-cols-2" aria-label={t.books}>
        <BookCard book={arab} chapterCount={getBookChapters("arab").length} locale={locale} priority />
        <BookCard book={ibrahimi} chapterCount={getBookChapters("ibrahimi").length} locale={locale} />
      </section>
    </div>
  );
}
