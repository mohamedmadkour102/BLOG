import type { UiCopy } from "@/lib/i18n";

export function AuthorBio({ copy }: { copy: UiCopy }) {
  return (
    <div className="mx-auto mt-4 max-w-2xl space-y-3 text-[1.02rem] leading-8 text-[var(--muted)]">
      {copy.bio.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </div>
  );
}
