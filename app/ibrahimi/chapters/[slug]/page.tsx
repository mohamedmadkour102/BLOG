import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReadingArticle } from "@/components/ReadingArticle";
import { getBookChapters, getIbrahimiBook } from "@/lib/books";
import { getLocale } from "@/lib/locale";
import { getLocalizedChapters } from "@/lib/localized-chapters";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getBookChapters("ibrahimi").map((chapter) => ({ slug: chapter.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const current = getLocalizedChapters("ibrahimi", locale).find((chapter) => chapter.slug === slug);
  if (!current) return { title: { absolute: "فصل غير موجود" } };
  return { title: { absolute: current.title } };
}

export default async function IbrahimiChapterPage({ params }: PageProps) {
  const { slug } = await params;
  const locale = await getLocale();
  const book = getIbrahimiBook(locale);
  const chapters = getLocalizedChapters("ibrahimi", locale);
  const index = chapters.findIndex((chapter) => chapter.slug === slug);
  const current = index >= 0 ? chapters[index] : undefined;
  if (!current) notFound();

  return (
    <ReadingArticle
      bookTitle={book.title}
      bookHref={book.href}
      chaptersHref={book.chaptersHref}
      basePath="/ibrahimi/chapters"
      current={current}
      previous={index > 0 ? chapters[index - 1] : null}
      next={index < chapters.length - 1 ? chapters[index + 1] : null}
      index={index + 1}
      total={chapters.length}
      locale={locale}
    />
  );
}
