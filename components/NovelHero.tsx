import Image from "next/image";
import Link from "next/link";
import type { NovelSettings } from "@/types/novel";
import { ExportWordButton } from "@/components/ExportWordButton";
import type { Chapter } from "@/types/chapter";

interface NovelHeroProps {
  novel: NovelSettings;
  chapters: Chapter[];
  firstChapterSlug?: string;
  firstEditedChapterSlug?: string;
  editedChapters?: Chapter[];
  /** Reading routes. Defaults keep عرب التية unchanged. */
  chaptersBasePath?: string;
  editedBasePath?: string;
}

export function NovelHero({
  novel,
  chapters,
  firstChapterSlug,
  firstEditedChapterSlug,
  editedChapters = [],
  chaptersBasePath = "/chapters",
  editedBasePath = "/edited/chapters",
}: NovelHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-[var(--border)] pb-16 pt-10 sm:pb-24 sm:pt-14">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background: `
            radial-gradient(ellipse 80% 55% at 85% 0%, rgba(212, 196, 168, 0.55) 0%, transparent 58%),
            radial-gradient(ellipse 60% 50% at 0% 100%, rgba(197, 208, 196, 0.45) 0%, transparent 52%),
            linear-gradient(180deg, transparent 55%, rgba(28, 25, 23, 0.04) 100%)
          `,
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-16 -z-10 h-64 w-64 rounded-full border border-[var(--border)]/60 opacity-40"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 bottom-8 -z-10 h-48 w-48 rounded-full border border-[var(--accent)]/20 opacity-50"
      />

      <div className="mx-auto max-w-2xl text-center">
        {novel.coverImage ? (
          <div className="mx-auto mb-12 w-full max-w-[22rem] sm:mb-16 sm:max-w-[26rem]">
            <Image
              src={novel.coverImage}
              alt={`غلاف رواية ${novel.title}`}
              width={681}
              height={1024}
              priority
              className="h-auto w-full shadow-[0_24px_60px_-20px_rgba(28,25,23,0.55)]"
              sizes="(max-width: 640px) 88vw, 416px"
            />
          </div>
        ) : null}

        <div
          aria-hidden
          className="mx-auto h-px w-24 bg-gradient-to-l from-transparent via-[var(--border)] to-transparent"
        />

        <h1 className="mt-8 font-[family-name:var(--font-display)] text-5xl leading-[1.12] text-[var(--ink)] sm:mt-10 sm:text-6xl md:text-7xl">
          {novel.title}
        </h1>

        {novel.part ? (
          <p className="mt-6 text-sm tracking-[0.35em] text-[var(--muted)] sm:mt-8 sm:text-base">
            {novel.part}
          </p>
        ) : null}

        <div
          aria-hidden
          className="mx-auto mt-8 flex items-center justify-center gap-3 text-[var(--accent)]/70"
        >
          <span className="h-px w-10 bg-[var(--accent)]/35" />
          <span className="text-xs">◆</span>
          <span className="h-px w-10 bg-[var(--accent)]/35" />
        </div>

        {novel.volumeTitle ? (
          <p className="mt-8 font-[family-name:var(--font-display)] text-3xl text-[var(--accent)] sm:mt-10 sm:text-4xl">
            « {novel.volumeTitle} »
          </p>
        ) : null}

        <div className="mt-12 sm:mt-14">
          <p className="text-[0.7rem] tracking-[0.25em] text-[var(--muted)]">المؤلف</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-2xl text-[var(--ink)] sm:text-3xl">
            {novel.author}
          </p>
        </div>

        <div className="mt-12 flex flex-col items-center gap-4 sm:mt-14">
          <div className="flex flex-wrap items-center justify-center gap-3">
            {firstChapterSlug ? (
              <Link
                href={`${chaptersBasePath}/${firstChapterSlug}`}
                className="inline-flex items-center justify-center rounded-md bg-[var(--ink)] px-7 py-3.5 text-sm font-medium text-[var(--paper)] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                ابدأ القراءة
              </Link>
            ) : (
              <span className="inline-flex items-center justify-center rounded-md bg-[var(--ink)]/40 px-7 py-3.5 text-sm text-[var(--paper)]">
                لا توجد فصول منشورة بعد
              </span>
            )}
            {firstEditedChapterSlug ? (
              <Link
                href={`${editedBasePath}/${firstEditedChapterSlug}`}
                className="inline-flex items-center justify-center rounded-md border border-[var(--accent)] bg-transparent px-7 py-3.5 text-sm font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent-soft)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                النسخة المحررة
              </Link>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <ExportWordButton novel={novel} chapters={chapters} />
            {editedChapters.length > 0 ? (
              <ExportWordButton novel={novel} chapters={editedChapters} label="تصدير المحرّرة" />
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
