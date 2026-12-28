"use client";

import { useState } from "react";
import type { Chapter } from "@/types/chapter";
import type { NovelSettings } from "@/types/novel";
import { downloadBlob, exportNovelToDocx } from "@/lib/word-export";

interface ExportWordButtonProps {
  novel: NovelSettings;
  chapters: Chapter[];
  className?: string;
  variant?: "primary" | "secondary";
  label?: string;
}

export function ExportWordButton({
  novel,
  chapters,
  className = "",
  variant = "secondary",
  label = "تصدير الرواية إلى Word",
}: ExportWordButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleExport() {
    if (loading) return;

    const published = chapters.filter((c) => c.published);
    if (published.length === 0) {
      setError("لا توجد فصول منشورة للتصدير.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { blob, fileName } = await exportNovelToDocx({
        novel,
        chapters: published,
      });
      downloadBlob(blob, fileName);
    } catch (err) {
      console.error("[export]", err);
      setError("تعذّر إنشاء ملف Word. حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  const base =
    variant === "primary"
      ? "bg-[var(--ink)] text-[var(--paper)] hover:opacity-90"
      : "border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)] hover:bg-[var(--surface-hover)]";

  return (
    <div className={`inline-flex flex-col gap-2 ${className}`}>
      <button
        type="button"
        onClick={handleExport}
        disabled={loading}
        aria-busy={loading}
        className={`inline-flex items-center justify-center rounded-md px-5 py-2.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60 ${base}`}
      >
        {loading ? "جاري إنشاء الملف..." : label}
      </button>
      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
