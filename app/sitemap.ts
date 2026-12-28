import type { MetadataRoute } from "next";
import { getArabReadingChapters, getBookChapters } from "@/lib/books";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ahmedmadkour.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const arab = getArabReadingChapters();
  const ibrahimi = getBookChapters("ibrahimi");
  const now = new Date();

  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/arab`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${SITE_URL}/chapters`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/ibrahimi`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${SITE_URL}/ibrahimi/chapters`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    ...arab.map((chapter) => ({
      url: `${SITE_URL}/chapters/${chapter.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...ibrahimi.map((chapter) => ({
      url: `${SITE_URL}/ibrahimi/chapters/${chapter.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
