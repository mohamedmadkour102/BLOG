import Link from "next/link";
import { ui } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export default async function IbrahimiChapterNotFound() {
  const locale = await getLocale();
  const t = ui[locale];
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--ink)]">{t.notFound}</h1>
      <Link
        href="/ibrahimi"
        className="mt-8 inline-flex min-h-12 items-center rounded-full bg-[var(--ink)] px-6 text-sm text-[var(--paper)]"
      >
        {t.backToBook}
      </Link>
    </div>
  );
}
