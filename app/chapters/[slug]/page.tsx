import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChapterNavigation } from "@/components/ChapterNavigation";
import { ExportWordButton } from "@/components/ExportWordButton";
import { MarkdownContent } from "@/components/MarkdownContent";
import {
  getAdjacentChapters,
  getPublishedChapters,
  getPublishedChapterSlugs,
} from "@/lib/chapters";
import { getNovelSettings } from "@/lib/novel";
import { formatChapterLabel } from "@/lib/utils";

interface ChapterPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getPublishedChapterSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: ChapterPageProps): Promise<Metadata> {
  const { slug } = await params;
  const novel = getNovelSettings();
  const { current } = getAdjacentChapters(slug);

  if (!current) {
    return { title: "فصل غير موجود" };
  }

  return {
    title: current.title,
    description: `${formatChapterLabel(current.chapterNumber)} من رواية ${novel.title}`,
    openGraph: {
      title: `${current.title} | ${novel.title}`,
      description: `${formatChapterLabel(current.chapterNumber)} — ${novel.author}`,
      locale: "ar_SA",
      type: "article",
    },
  };
}

export default async function ChapterPage({ params }: ChapterPageProps) {
  const { slug } = await params;
  const novel = getNovelSettings();
  const allPublished = getPublishedChapters();
  const { current, previous, next } = getAdjacentChapters(slug);

  if (!current) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-sm text-[var(--muted)]">{novel.title}</p>
      <p className="mt-2 text-xs tracking-wide text-[var(--muted)]">
        {formatChapterLabel(current.chapterNumber)}
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl leading-snug text-[var(--ink)] sm:text-4xl">
        {current.title}
      </h1>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-b border-[var(--border)] pb-6">
        <Link
          href="/chapters"
          className="text-sm text-[var(--accent)] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          العودة إلى قائمة الفصول
        </Link>
        <ExportWordButton novel={novel} chapters={allPublished} />
      </div>

      <div className="mt-10">
        <MarkdownContent content={current.body} />
      </div>

      <ChapterNavigation previous={previous} next={next} />
    </article>
  );
}
