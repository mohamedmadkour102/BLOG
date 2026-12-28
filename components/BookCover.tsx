import Image from "next/image";
import type { BookInfo } from "@/lib/books";

interface BookCoverProps {
  book: BookInfo;
  priority?: boolean;
  size?: "card" | "hero";
}

export function BookCover({ book, priority = false, size = "card" }: BookCoverProps) {
  const frame =
    size === "hero"
      ? "mx-auto w-[min(62vw,14.5rem)] sm:w-[17.5rem]"
      : "w-[6.8rem] shrink-0 self-start sm:w-[9rem]";

  if (book.coverImage) {
    return (
      <div className={`${frame} overflow-hidden rounded-[0.7rem] shadow-[0_18px_40px_-18px_rgba(22,16,10,0.7)]`}>
        <Image
          src={book.coverImage}
          alt={book.title}
          width={681}
          height={1024}
          priority={priority}
          className="h-auto w-full"
          sizes={size === "hero" ? "280px" : "144px"}
        />
      </div>
    );
  }

  return (
    <div
      className={`${frame} relative overflow-hidden rounded-[0.7rem] shadow-[0_18px_40px_-18px_rgba(22,16,10,0.7)] ${
        size === "hero" ? "aspect-[2/3]" : "aspect-[2/3]"
      }`}
      aria-hidden
    >
      <div className="absolute inset-0 bg-[linear-gradient(165deg,#1b2740_0%,#0e1524_48%,#1a140c_100%)]" />
      <div className="absolute inset-[7px] rounded-[0.45rem] border border-[#d4b06a]/45" />
      <div className="absolute inset-0 flex flex-col items-center justify-between px-3 py-5 text-center">
        <p className="text-[0.62rem] tracking-[0.28em] text-[#d4b06a]">{book.kicker}</p>
        <div>
          <p className="font-[family-name:var(--font-display)] text-[1.05rem] leading-[1.45] text-[#f3e6c8] sm:text-[1.15rem]">
            {book.title}
          </p>
          <span className="mx-auto mt-3 block h-px w-10 bg-[#d4b06a]/70" />
        </div>
        <p className="text-[0.7rem] text-[#d4b06a]">{book.author}</p>
      </div>
    </div>
  );
}
