"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ui, type Locale } from "@/lib/i18n";

export function Footer({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const t = ui[locale];
  const reading =
    /^\/chapters\/[^/]+$/.test(pathname) || /^\/ibrahimi\/chapters\/[^/]+$/.test(pathname);

  if (reading) return null;

  return (
    <footer className="mt-auto border-t border-[var(--line)] bg-[var(--card)]/70">
      <div className="mx-auto max-w-3xl px-4 py-8 text-center text-sm text-[var(--muted)] sm:px-6">
        <p className="font-[family-name:var(--font-display)] text-xl font-bold text-[var(--ink)]">{t.author}</p>
        <nav aria-label={t.books} className="mt-2 flex justify-center gap-2">
          <Link href="/" className="inline-flex min-h-11 items-center px-3 hover:text-[var(--ink)]">
            {t.books}
          </Link>
          <Link href="/about" className="inline-flex min-h-11 items-center px-3 hover:text-[var(--ink)]">
            {t.about}
          </Link>
        </nav>
        <p className="mt-2">{t.footerLead}</p>
        <p className="mt-3 text-xs">
          © {new Date().getFullYear()} {t.rights}
        </p>
      </div>
    </footer>
  );
}
