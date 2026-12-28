export interface ChapterFrontMatter {
  title: string;
  slug: string;
  chapterNumber: number;
  published: boolean;
}

export interface Chapter extends ChapterFrontMatter {
  body: string;
  fileName: string;
  /** Set when a reader asked for another language and only the Arabic text exists. */
  untranslated?: boolean;
}

export interface ChapterSummary {
  title: string;
  slug: string;
  chapterNumber: number;
}
