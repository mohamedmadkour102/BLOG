"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";

const LANGS: { id: Locale; label: string }[] = [
  { id: "ar", label: "ع" },
  { id: "en", label: "EN" },
  { id: "fr", label: "FR" },
];

interface LocaleThemeControlsProps {
  locale: Locale;
  languageLabel: string;
  lightLabel: string;
  darkLabel: string;
}

export function LocaleThemeControls({
  locale,
  languageLabel,
  lightLabel,
  darkLabel,
}: LocaleThemeControlsProps) {
  const router = useRouter();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function setLocale(next: Locale) {
    document.cookie = `blog_lang=${next}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }

  function toggleTheme() {
    const nextDark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", nextDark);
    localStorage.setItem("blog-theme", nextDark ? "dark" : "light");
    setDark(nextDark);
  }

  return (
    <div className="flex items-center gap-1">
      <div
        role="group"
        aria-label={languageLabel}
        className="flex items-center rounded-full border border-[var(--line)] bg-[var(--card)] p-0.5"
      >
        {LANGS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLocale(item.id)}
            className={`inline-flex min-h-9 min-w-9 items-center justify-center rounded-full px-2 text-xs font-semibold ${
              locale === item.id
                ? "bg-[var(--ink)] text-[var(--paper)]"
                : "text-[var(--muted)]"
            }`}
            aria-pressed={locale === item.id}
          >
            {item.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={toggleTheme}
        className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--card)] text-[var(--ink)]"
        aria-label={dark ? lightLabel : darkLabel}
        title={dark ? lightLabel : darkLabel}
      >
        {dark ? "☀" : "☾"}
      </button>
    </div>
  );
}
