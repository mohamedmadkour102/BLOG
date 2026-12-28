import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChapterReadingPage } from "@/components/ChapterReadingPage";
import { getArabReadingChapters } from "@/lib/books";
import { getLocale } from "@/lib/locale";
import { getLocalizedChapters } from "@/lib/localized-chapters";

interface ChapterPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getArabReadingChapters().map((chapter) => ({ slug: chapter.slug }));
}

export async function generateMetadata({ params }: ChapterPageProps): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const current = getLocalizedChapters("arab", locale).find((chapter) => chapter.slug === slug);
  if (!current) return { title: "فصل غير موجود" };
  return { title: current.title };
}

export default async function ChapterPage({ params }: ChapterPageProps) {
  const { slug } = await params;
  const locale = await getLocale();
  const current = getLocalizedChapters("arab", locale).find((chapter) => chapter.slug === slug);
  if (!current) notFound();
  return <ChapterReadingPage slug={slug} locale={locale} />;
}
