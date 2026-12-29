"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_READING_PREFS,
  READING_PREFS_KEY,
  applyReadingPrefs,
  isReadingPrefs,
  type ReadLeading,
  type ReadScale,
  type ReadWidth,
  type ReadingPrefs,
} from "@/lib/reading-prefs";
import type { Locale } from "@/lib/i18n";

const COPY: Record<
  Locale,
  {
    open: string;
    close: string;
    size: string;
    leading: string;
    width: string;
    smaller: string;
    normal: string;
    larger: string;
    tight: string;
    loose: string;
    narrow: string;
    wide: string;
  }
> = {
  ar: {
    open: "إعدادات القراءة",
    close: "إغلاق",
    size: "حجم الخط",
    leading: "تباعد السطور",
    width: "عرض العمود",
    smaller: "أصغر",
    normal: "عادي",
    larger: "أكبر",
    tight: "متقارب",
    loose: "واسع",
    narrow: "ضيق",
    wide: "أعرض",
  },
  en: {
    open: "Reading settings",
    close: "Close",
    size: "Text size",
    leading: "Line spacing",
    width: "Column width",
    smaller: "Smaller",
    normal: "Normal",
    larger: "Larger",
    tight: "Tight",
    loose: "Loose",
    narrow: "Narrow",
    wide: "Wide",
  },
  fr: {
    open: "Réglages de lecture",
    close: "Fermer",
    size: "Taille du texte",
    leading: "Interligne",
    width: "Largeur de colonne",
    smaller: "Plus petit",
    normal: "Normal",
    larger: "Plus grand",
    tight: "Serré",
    loose: "Aéré",
    narrow: "Étroit",
    wide: "Large",
  },
};

function readPrefs(): ReadingPrefs {
  try {
    const raw = localStorage.getItem(READING_PREFS_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return isReadingPrefs(parsed) ? parsed : DEFAULT_READING_PREFS;
  } catch {
    return DEFAULT_READING_PREFS;
  }
}

export function ReadingTools({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  const [open, setOpen] = useState(false);
  const [prefs, setPrefs] = useState<ReadingPrefs>(DEFAULT_READING_PREFS);

  useEffect(() => {
    const next = readPrefs();
    setPrefs(next);
    applyReadingPrefs(next);
  }, []);

  function update(patch: Partial<ReadingPrefs>) {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    applyReadingPrefs(next);
    localStorage.setItem(READING_PREFS_KEY, JSON.stringify(next));
  }

  return (
    <div className="mb-6">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex min-h-11 items-center rounded-full border border-[var(--line)] bg-[var(--card)] px-4 text-sm text-[var(--ink)]"
        aria-expanded={open}
      >
        {open ? t.close : t.open}
      </button>
      {open ? (
        <div className="mt-3 grid gap-3 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4">
          <Choice
            label={t.size}
            value={prefs.scale}
            options={[
              { id: "sm", label: t.smaller },
              { id: "md", label: t.normal },
              { id: "lg", label: t.larger },
            ]}
            onChange={(scale) => update({ scale: scale as ReadScale })}
          />
          <Choice
            label={t.leading}
            value={prefs.leading}
            options={[
              { id: "tight", label: t.tight },
              { id: "normal", label: t.normal },
              { id: "loose", label: t.loose },
            ]}
            onChange={(leading) => update({ leading: leading as ReadLeading })}
          />
          <Choice
            label={t.width}
            value={prefs.width}
            options={[
              { id: "narrow", label: t.narrow },
              { id: "normal", label: t.normal },
              { id: "wide", label: t.wide },
            ]}
            onChange={(width) => update({ width: width as ReadWidth })}
          />
        </div>
      ) : null}
    </div>
  );
}

function Choice({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { id: string; label: string }[];
  onChange: (id: string) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-xs text-[var(--muted)]">{label}</p>
      <div className="grid grid-cols-3 gap-2">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            className={`min-h-10 rounded-xl border text-sm ${
              value === option.id
                ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                : "border-[var(--line)] text-[var(--ink)]"
            }`}
            aria-pressed={value === option.id}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
