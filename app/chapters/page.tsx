import type { Metadata } from "next";
import Link from "next/link";
import { ChapterCard } from "@/components/ChapterCard";
import { ExportWordButton } from "@/components/ExportWordButton";
import { getPublishedChapters } from "@/lib/chapters";
import { getNovelSettings } from "@/lib/novel";

export const metadata: Metadata = {
  title: "الفصول",
  description: "قائمة فصول الرواية المنشورة مرتبة حسب رقم الفصل.",
};

export default function ChaptersPage() {
  const novel = getNovelSettings();
  const chapters = getPublishedChapters();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 flex flex-col gap-4 border-b border-[var(--border)] pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--ink)] sm:text-4xl">
            فصول الرواية
          </h1>
          <p className="mt-2 text-[var(--muted)]">
            مرتبة تصاعديًا حسب رقم الفصل — {chapters.length} فصل منشور
          </p>
        </div>
        <ExportWordButton novel={novel} chapters={chapters} />
      </div>

      {chapters.length === 0 ? (
        <p className="text-[var(--muted)]">لا توجد فصول منشورة حاليًا.</p>
      ) : (
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)]/70 px-4 sm:px-6">
          {chapters.map((chapter) => (
            <ChapterCard
              key={chapter.slug}
              chapter={{
                title: chapter.title,
                slug: chapter.slug,
                chapterNumber: chapter.chapterNumber,
              }}
            />
          ))}
        </div>
      )}

      <p className="mt-8">
        <Link
          href="/"
          className="text-sm text-[var(--accent)] underline-offset-4 hover:underline"
        >
          العودة إلى الرئيسية
        </Link>
      </p>
    </div>
  );
}
