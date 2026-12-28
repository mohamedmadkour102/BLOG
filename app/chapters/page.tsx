import type { Metadata } from "next";
import Link from "next/link";
import { ChapterCard } from "@/components/ChapterCard";
import { getArabBook } from "@/lib/books";
import { ui } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { getLocalizedChapters } from "@/lib/localized-chapters";

export const metadata: Metadata = {
  title: "فصول عرب التية",
};

export default async function ChaptersPage() {
  const locale = await getLocale();
  const t = ui[locale];
  const book = getArabBook(locale);
  const chapters = getLocalizedChapters("arab", locale);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <p className="text-sm font-medium text-[var(--gold-ink)]">{book.title}</p>
      <h1 className="mt-1 font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.4] text-[var(--ink)]">{t.chaptersTitle}</h1>
      <div className="mt-6 rounded-[1.3rem] border border-[var(--line)] overflow-hidden bg-[var(--card)]">
        {chapters.map((chapter) => (
          <ChapterCard
            key={chapter.slug}
            locale={locale}
            basePath="/chapters"
            chapter={{
              title: chapter.title,
              slug: chapter.slug,
              chapterNumber: chapter.chapterNumber,
            }}
          />
        ))}
      </div>
      <p className="mt-6">
        <Link href={book.href} className="inline-flex min-h-11 items-center text-sm text-[var(--olive)]">
          {t.backToBook}
        </Link>
      </p>
    </div>
  );
}
