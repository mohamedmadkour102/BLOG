import type { Metadata } from "next";
import Link from "next/link";
import { AuthorBio } from "@/components/AuthorBio";
import { ProfileHeader } from "@/components/ProfileHeader";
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
    <div className="pb-14">
      <ProfileHeader name={author} kicker={t.blogKicker}>
        <AuthorBio copy={t} />
        <p className="mx-auto mt-6 max-w-xl leading-8 text-[var(--ink)]">{t.aboutLead(author)}</p>
      </ProfileHeader>
      <div className="mx-auto mt-8 flex max-w-3xl flex-col gap-3 px-4 sm:px-6">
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
      <p className="mt-8 px-4 text-center text-sm text-[var(--muted)]">{arab.copyright}</p>
    </div>
  );
}
