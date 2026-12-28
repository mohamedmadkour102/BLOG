import Image from "next/image";

interface AuthorPortraitProps {
  name: string;
  size?: "hero" | "compact";
}

export function AuthorPortrait({ name, size = "hero" }: AuthorPortraitProps) {
  const frame = size === "hero" ? "w-52 sm:w-64" : "w-40 sm:w-48";
  return (
    <div className={`portrait ${frame}`}>
      <Image
        src="/images/author.jpg"
        alt={name}
        width={880}
        height={880}
        priority
        sizes={size === "hero" ? "(max-width: 640px) 208px, 256px" : "(max-width: 640px) 160px, 192px"}
        className="aspect-square w-full rounded-full object-cover"
      />
    </div>
  );
}
