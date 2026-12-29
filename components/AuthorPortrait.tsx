import Image from "next/image";

export function AuthorPortrait({ name }: { name: string }) {
  return (
    <div className="portrait w-44 sm:w-56">
      <Image
        src="/images/author-portrait.jpg"
        alt={name}
        width={800}
        height={800}
        priority
        sizes="(max-width: 640px) 176px, 224px"
        className="aspect-square w-full rounded-full object-cover"
      />
    </div>
  );
}
