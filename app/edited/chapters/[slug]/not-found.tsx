import Link from "next/link";

export default function EditedChapterNotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--ink)]">
        الفصل غير موجود
      </h1>
      <p className="mt-4 text-[var(--muted)]">
        قد يكون الرابط غير صحيح، أو أن الفصل غير منشور في النسخة المحررة بعد.
      </p>
      <Link
        href="/edited/chapters"
        className="mt-8 inline-flex rounded-md bg-[var(--ink)] px-5 py-2.5 text-sm text-[var(--paper)] hover:opacity-90"
      >
        العودة إلى النسخة المحررة
      </Link>
    </div>
  );
}
