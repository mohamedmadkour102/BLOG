import Link from "next/link";
import { LocaleThemeControls } from "@/components/LocaleThemeControls";
import { getAuthorName } from "@/lib/books";
import { ui } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export async function Header() {
  const locale = await getLocale();
  const t = ui[locale];
  const author = getAuthorName(locale);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)]/80 bg-[var(--paper)]/90 backdrop-blur-md">
      <div className="mx-auto flex min-h-14 max-w-5xl items-center justify-between gap-2 px-3 py-2 sm:min-h-16 sm:px-6">
        <Link
          href="/"
          className="min-w-0 truncate font-[family-name:var(--font-display)] text-[1.3rem] font-bold text-[var(--ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] sm:text-[1.55rem]"
        >
          {author}
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          <nav aria-label={t.books} className="hidden items-center gap-1 sm:flex">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-full px-3 text-sm text-[var(--muted)] transition hover:bg-[var(--card)] hover:text-[var(--ink)]"
            >
              {t.books}
            </Link>
            <Link
              href="/about"
              className="inline-flex min-h-11 items-center rounded-full px-3 text-sm text-[var(--muted)] transition hover:bg-[var(--card)] hover:text-[var(--ink)]"
            >
              {t.about}
            </Link>
          </nav>
          <LocaleThemeControls
            locale={locale}
            languageLabel={t.language}
            lightLabel={t.themeLight}
            darkLabel={t.themeDark}
          />
        </div>
      </div>
    </header>
  );
}
