import Link from "next/link";
import { getNovelSettings } from "@/lib/novel";

const links = [
  { href: "/", label: "الرئيسية" },
  { href: "/chapters", label: "الفصول" },
  { href: "/about", label: "عن الرواية" },
];

export function Header() {
  const novel = getNovelSettings();

  return (
    <header className="border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link
          href="/"
          className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-[var(--ink)] transition-colors hover:text-[var(--accent)] sm:text-xl"
        >
          {novel.title}
        </Link>
        <nav aria-label="القائمة الرئيسية" className="flex items-center gap-1 sm:gap-3">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-2 py-1.5 text-sm text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
