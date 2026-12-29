import type { UiCopy } from "@/lib/i18n";

interface AuthorBioProps {
  copy: UiCopy;
  /** Show only the first paragraph, with the rest behind a button. */
  collapsed?: boolean;
}

export function AuthorBio({ copy, collapsed = false }: AuthorBioProps) {
  const [lead, ...rest] = copy.bio;
  const more = rest.map((paragraph) => (
    <p key={paragraph} className="mt-3">
      {paragraph}
    </p>
  ));

  return (
    <div className="mx-auto mt-4 max-w-2xl text-[1.02rem] leading-8 text-[var(--muted)]">
      <p>{lead}</p>
      {collapsed ? (
        <details className="bio-more">
          <summary className="inline-flex min-h-11 cursor-pointer items-center px-3 text-sm font-medium text-[var(--gold-ink)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]">
            <span className="when-closed">{copy.bioMore}</span>
            <span className="when-open">{copy.bioLess}</span>
          </summary>
          {more}
        </details>
      ) : (
        more
      )}
    </div>
  );
}
