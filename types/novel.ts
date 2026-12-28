export interface NovelSettings {
  title: string;
  /** e.g. الجزء الأول */
  part: string;
  /** e.g. شيء — عنوان المجلد/القسم */
  volumeTitle: string;
  author: string;
  description: string;
  copyright: string;
  language: string;
  /** Public path to cover image, e.g. /images/cover.png */
  coverImage?: string;
}
