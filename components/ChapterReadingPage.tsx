import { ReadingArticle } from "@/components/ReadingArticle";
import { getArabBook } from "@/lib/books";
import type { Locale } from "@/lib/i18n";
import { getLocalizedChapters } from "@/lib/localized-chapters";

interface ChapterReadingPageProps {
  slug: string;
  locale: Locale;
}

export function ChapterReadingPage({ slug, locale }: ChapterReadingPageProps) {
  const book = getArabBook(locale);
  const chapters = getLocalizedChapters("arab", locale);
  const index = chapters.findIndex((chapter) => chapter.slug === slug);
  const current = index >= 0 ? chapters[index] : undefined;

  if (!current) {
    return null;
  }

  return (
    <ReadingArticle
      bookTitle={book.title}
      bookHref={book.href}
      chaptersHref={book.chaptersHref}
      basePath="/chapters"
      current={current}
      previous={index > 0 ? chapters[index - 1] : null}
      next={index < chapters.length - 1 ? chapters[index + 1] : null}
      index={index + 1}
      total={chapters.length}
      locale={locale}
    />
  );
}
