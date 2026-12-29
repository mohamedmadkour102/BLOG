import Image from "next/image";
import type { ReactNode } from "react";
import { AuthorPortrait } from "@/components/AuthorPortrait";

interface ProfileHeaderProps {
  name: string;
  kicker: string;
  children?: ReactNode;
}

/** Cover photo with the author's full portrait centred over its bottom edge. */
export function ProfileHeader({ name, kicker, children }: ProfileHeaderProps) {
  return (
    <section className="profile-header">
      <div aria-hidden className="profile-backdrop">
        <Image src="/images/profile-cover.jpg" alt="" fill sizes="64px" className="object-cover" />
      </div>
      <div className="profile-cover">
        <Image
          src="/images/profile-cover.jpg"
          alt=""
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 1024px"
          className="object-cover"
        />
      </div>
      <div className="relative -mt-40 px-4 text-center sm:-mt-64 sm:px-6">
        <AuthorPortrait name={name} />
        <h1 className="mt-5 font-[family-name:var(--font-display)] text-[2.6rem] font-bold leading-[1.35] text-[var(--ink)] sm:text-6xl sm:leading-[1.35]">
          {name}
        </h1>
        <p className="mt-1 text-sm font-medium tracking-[0.2em] text-[var(--gold-ink)] sm:text-base">{kicker}</p>
        {children}
      </div>
    </section>
  );
}
