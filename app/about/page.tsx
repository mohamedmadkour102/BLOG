import type { Metadata } from "next";
import { getNovelSettings } from "@/lib/novel";

export const metadata: Metadata = {
  title: "عن الرواية",
};

export default function AboutPage() {
  const novel = getNovelSettings();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--ink)] sm:text-4xl">
        عن الرواية
      </h1>
      <dl className="mt-10 space-y-8">
        <div>
          <dt className="text-sm text-[var(--muted)]">العنوان</dt>
          <dd className="mt-1 text-xl text-[var(--ink)]">{novel.title}</dd>
        </div>
        <div>
          <dt className="text-sm text-[var(--muted)]">الكاتب</dt>
          <dd className="mt-1 text-xl text-[var(--ink)]">{novel.author}</dd>
        </div>
        <div>
          <dt className="text-sm text-[var(--muted)]">النبذة</dt>
          <dd className="mt-2 max-w-2xl leading-8 text-[var(--muted)]">{novel.description}</dd>
        </div>
        <div>
          <dt className="text-sm text-[var(--muted)]">الحقوق</dt>
          <dd className="mt-1 text-[var(--ink)]">{novel.copyright}</dd>
        </div>
      </dl>
    </div>
  );
}
