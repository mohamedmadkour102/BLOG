import type { Metadata } from "next";
import { BookLanding } from "@/components/BookLanding";
import { getIbrahimiBook } from "@/lib/books";
import { getLocale } from "@/lib/locale";
import { getLocalizedChapters } from "@/lib/localized-chapters";

export const metadata: Metadata = {
  title: { absolute: "الكرسي الإبراهيمي المقدس" },
};

export default async function IbrahimiHomePage() {
  const locale = await getLocale();
  const chapters = getLocalizedChapters("ibrahimi", locale).map(({ title, slug, chapterNumber }) => ({
    title,
    slug,
    chapterNumber,
  }));
  return <BookLanding book={getIbrahimiBook(locale)} chapters={chapters} locale={locale} />;
}
