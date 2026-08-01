import { getNovelSettings } from "@/lib/novel";

export function Footer() {
  const novel = getNovelSettings();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-3xl flex-col gap-1 px-4 py-8 text-sm text-[var(--muted)] sm:px-6">
        <p>
          © {year} {novel.author} — {novel.title}
        </p>
        <p>{novel.copyright}</p>
      </div>
    </footer>
  );
}
