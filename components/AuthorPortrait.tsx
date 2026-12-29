import Image from "next/image";

export function AuthorPortrait({ name }: { name: string }) {
  return (
    <div className="portrait w-64 sm:w-80">
      <Image
        src="/images/author-full.jpg"
        alt={name}
        width={1283}
        height={1600}
        priority
        sizes="(max-width: 640px) 256px, 320px"
        className="h-auto w-full"
      />
    </div>
  );
}
