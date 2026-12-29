"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const PREFIX = "blog-read-pos:";

export function ReadingResume() {
  const pathname = usePathname();

  useEffect(() => {
    const key = `${PREFIX}${pathname}`;
    const saved = Number(localStorage.getItem(key) || "0");
    if (saved > 80) {
      window.scrollTo(0, saved);
    }

    let frame = 0;
    function persist() {
      localStorage.setItem(key, String(Math.round(window.scrollY)));
    }
    function onScroll() {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        persist();
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", persist);
    return () => {
      persist();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", persist);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return null;
}
