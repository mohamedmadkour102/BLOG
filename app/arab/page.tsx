import type { Metadata } from "next";
import { BookLanding } from "@/components/BookLanding";
import { getArabBook } from "@/lib/books";
import { getLocale } from "@/lib/locale";
import { getLocalizedChapters } from "@/lib/localized-chapters";

export const metadata: Metadata = {
  title: "عرب التية",
};

export default async function ArabBookPage() {
  const locale = await getLocale();
  const chapters = getLocalizedChapters("arab", locale).map(({ title, slug, chapterNumber }) => ({
    title,
    slug,
    chapterNumber,
  }));
  return <BookLanding book={getArabBook(locale)} chapters={chapters} locale={locale} />;
}
