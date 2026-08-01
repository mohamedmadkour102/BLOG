import type { Metadata } from "next";
import { ChapterCard } from "@/components/ChapterCard";
import { NovelHero } from "@/components/NovelHero";
import { getPublishedChapters } from "@/lib/chapters";
import { getNovelSettings } from "@/lib/novel";

export const metadata: Metadata = {
  title: "الرئيسية",
};

export default function HomePage() {
  const novel = getNovelSettings();
  const chapters = getPublishedChapters();
  const firstSlug = chapters[0]?.slug;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6">
      <NovelHero novel={novel} chapters={chapters} firstChapterSlug={firstSlug} />

      <section className="py-12 sm:py-14" aria-labelledby="chapters-heading">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2
            id="chapters-heading"
            className="font-[family-name:var(--font-display)] text-2xl text-[var(--ink)]"
          >
            الفصول
          </h2>
          <p className="text-sm text-[var(--muted)]">
            {chapters.length} {chapters.length === 1 ? "فصل منشور" : "فصول منشورة"}
          </p>
        </div>

        {chapters.length === 0 ? (
          <p className="text-[var(--muted)]">لم يُنشر أي فصل بعد.</p>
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
      </section>
    </div>
  );
}
