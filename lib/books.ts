import { getPublishedChapters } from "@/lib/chapters";
import { getIbrahimiChapters, getIbrahimiSettings } from "@/lib/ibrahimi";
import { ui, type Locale } from "@/lib/i18n";
import { getNovelSettings } from "@/lib/novel";
import type { Chapter } from "@/types/chapter";

export type BookId = "arab" | "ibrahimi";

export interface BookInfo {
  id: BookId;
  href: string;
  chaptersHref: string;
  chapterHref: (slug: string) => string;
  title: string;
  kicker: string;
  subtitle: string;
  author: string;
  description: string;
  copyright: string;
  coverImage?: string;
  coverTone: "desert" | "navy";
}

const BOOK_COPY: Record<
  Locale,
  Record<
    BookId,
    { title: string; kicker: string; subtitle: string; description: string; copyright: string }
  >
> = {
  ar: {
    arab: {
      title: "عرب التية",
      kicker: "رواية",
      subtitle: "الجزء الأول — شيء",
      description: "رواية عرب التية — الجزء الأول، شيء. قصة عثمان بن صالح آل عتيق وصحراء لا تُقاس بالحدود.",
      copyright: "جميع الحقوق محفوظة للمؤلف أحمد مدكور.",
    },
    ibrahimi: {
      title: "الكرسي الإبراهيمي المقدس",
      kicker: "كتاب",
      subtitle: "المائدة الإبراهيمية",
      description:
        "نقاشات المائدة الإبراهيمية بين أحمد مدكور والسيد زيمند والسيدة هيلين، ثم حوار العودة مع جيمس.",
      copyright: "جميع الحقوق محفوظة للمؤلف أحمد مدكور.",
    },
  },
  en: {
    arab: {
      title: "Arabs of al-Tih",
      kicker: "Novel",
      subtitle: "Part One — Something",
      description:
        "Arabs of al-Tih — Part One, Something. The story of Othman bin Saleh Al Ateeq and a desert that is not measured by borders.",
      copyright: "All rights reserved to the author Ahmed Madkour.",
    },
    ibrahimi: {
      title: "The Sacred Abrahamic Chair",
      kicker: "Book",
      subtitle: "The Abrahamic table",
      description:
        "The Abrahamic table talks between Ahmed Madkour, Mr. Zemand, and Mrs. Helen, then the return conversation with James.",
      copyright: "All rights reserved to the author Ahmed Madkour.",
    },
  },
  fr: {
    arab: {
      title: "Les Arabes d'al-Tih",
      kicker: "Roman",
      subtitle: "Première partie — Chose",
      description:
        "Les Arabes d'al-Tih — première partie, Chose. L'histoire d'Othman ibn Saleh Al Ateeq et d'un désert que les frontières ne mesurent pas.",
      copyright: "Tous droits réservés à l'auteur Ahmed Madkour.",
    },
    ibrahimi: {
      title: "Le Siège abrahamique sacré",
      kicker: "Livre",
      subtitle: "La table abrahamique",
      description:
        "Les discussions de la table abrahamique entre Ahmed Madkour, M. Zemand et Mme Helen, puis l'entretien du retour avec James.",
      copyright: "Tous droits réservés à l'auteur Ahmed Madkour.",
    },
  },
};

export function getArabBook(locale: Locale = "ar"): BookInfo {
  const novel = getNovelSettings();
  const copy = BOOK_COPY[locale].arab;
  return {
    id: "arab",
    href: "/arab",
    chaptersHref: "/chapters",
    chapterHref: (slug) => `/chapters/${slug}`,
    title: locale === "ar" ? novel.title : copy.title,
    kicker: copy.kicker,
    subtitle: locale === "ar" ? [novel.part, novel.volumeTitle].filter(Boolean).join(" — ") || copy.subtitle : copy.subtitle,
    author: ui[locale].author,
    description: locale === "ar" ? novel.description || copy.description : copy.description,
    copyright: locale === "ar" ? novel.copyright : copy.copyright,
    coverImage: novel.coverImage,
    coverTone: "desert",
  };
}

export function getIbrahimiBook(locale: Locale = "ar"): BookInfo {
  const book = getIbrahimiSettings();
  const copy = BOOK_COPY[locale].ibrahimi;
  return {
    id: "ibrahimi",
    href: "/ibrahimi",
    chaptersHref: "/ibrahimi/chapters",
    chapterHref: (slug) => `/ibrahimi/chapters/${slug}`,
    title: locale === "ar" ? book.title : copy.title,
    kicker: copy.kicker,
    subtitle: copy.subtitle,
    author: ui[locale].author,
    description: locale === "ar" ? book.description || copy.description : copy.description,
    copyright: locale === "ar" ? book.copyright : copy.copyright,
    coverImage: book.coverImage || "/images/cover-ibrahimi.jpg",
    coverTone: "navy",
  };
}

export function getBooks(locale: Locale = "ar"): BookInfo[] {
  return [getArabBook(locale), getIbrahimiBook(locale)];
}

export function getArabReadingChapters(): Chapter[] {
  const edited = getPublishedChapters("edited");
  return edited.length > 0 ? edited : getPublishedChapters("original");
}

export function getBookChapters(id: BookId): Chapter[] {
  return id === "arab" ? getArabReadingChapters() : getIbrahimiChapters();
}

export function getAuthorName(locale: Locale = "ar"): string {
  return ui[locale].author;
}
