import type { Metadata } from "next";
import Link from "next/link";
import { AuthorPortrait } from "@/components/AuthorPortrait";
import { getArabBook, getAuthorName, getIbrahimiBook } from "@/lib/books";
import { ui } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export const metadata: Metadata = {
  title: "المؤلف",
};

export default async function AboutPage() {
  const locale = await getLocale();
  const t = ui[locale];
  const author = getAuthorName(locale);
  const arab = getArabBook(locale);
  const ibrahimi = getIbrahimiBook(locale);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 text-center sm:px-6 sm:py-14">
      <AuthorPortrait name={author} size="compact" />
      <p className="mt-8 text-sm font-medium tracking-[0.2em] text-[var(--gold-ink)]">{t.aboutKicker}</p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.4] text-[var(--ink)]">{author}</h1>
      <p className="mx-auto mt-4 max-w-xl text-[1.02rem] leading-8 text-[var(--muted)]">{t.aboutLead(author)}</p>
      <div className="mt-8 flex flex-col gap-3">
        <Link
          href={arab.href}
          className="flex min-h-14 items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--card)] px-5 transition hover:border-[var(--gold)]"
        >
          <span>{arab.title}</span>
          <span className="text-sm text-[var(--olive)]">{t.open}</span>
        </Link>
        <Link
          href={ibrahimi.href}
          className="flex min-h-14 items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--card)] px-5 transition hover:border-[var(--gold)]"
        >
          <span>{ibrahimi.title}</span>
          <span className="text-sm text-[var(--olive)]">{t.open}</span>
        </Link>
      </div>
      <p className="mt-8 text-sm text-[var(--muted)]">{arab.copyright}</p>
    </div>
  );
}
