import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  ImageRun,
  Packer,
  PageNumber,
  PageOrientation,
  Paragraph,
  TextRun,
  convertInchesToTwip,
  type IBorderOptions,
} from "docx";
import type { Chapter } from "@/types/chapter";
import type { NovelSettings } from "@/types/novel";
import { parseMarkdownToBlocks, type BlockNode, type InlineNode } from "@/lib/markdown";
import { formatDateISO, sanitizeFileName } from "@/lib/utils";

/** Word export typography — change FONT_FAMILY to switch the document font */
const FONT_FAMILY = "Traditional Arabic";
const BODY_SIZE = 28; // 14 pt
const TITLE_SIZE = 56; // 28 pt
const VOLUME_SIZE = 40; // 20 pt
const PART_SIZE = 26; // 13 pt
const AUTHOR_SIZE = 28; // 14 pt
const CHAPTER_TITLE_SIZE = 40; // 20 pt (markdown headings inside body)
const HEADER_SIZE = 18; // 9 pt
const SUBHEADING_SIZE = 32; // 16 pt
const RULE_COLOR = "8B7355";

/** Trade paperback-like page: 5.5 × 8.5 inches */
const PAGE_WIDTH = 7920; // 5.5 * 1440
const PAGE_HEIGHT = 12240; // 8.5 * 1440

/**
 * Margins (RTL Arabic novel):
 * Top/Bottom: 0.75"
 * Inner (binding side = RIGHT in RTL): 0.9"
 * Outer (LEFT in RTL): 0.65"
 *
 * docx uses fixed left/right; for RTL we map:
 * right = inner, left = outer
 */
const MARGIN_TOP = 1080;
const MARGIN_BOTTOM = 1080;
const MARGIN_INNER = 1296; // right
const MARGIN_OUTER = 936; // left

/** Near-bleed margins so the cover fills the first page */
const COVER_MARGIN = convertInchesToTwip(0.2);

/** Cover display size (pixels @ 96dpi) — fits 5.5×8.5" with 0.2" margins */
const COVER_DISPLAY_WIDTH = 490; // ~5.1"
const COVER_DISPLAY_HEIGHT = 737; // ~7.68" (keeps 681×1024 aspect)

const FIRST_LINE_INDENT = 360; // 0.25 inch
const LINE_SPACING = 312; // ~1.3 * 240

const NO_BORDER: IBorderOptions = {
  style: BorderStyle.NONE,
  size: 0,
  color: "FFFFFF",
};

export interface WordExportInput {
  novel: NovelSettings;
  chapters: Chapter[];
}

export interface WordExportResult {
  blob: Blob;
  fileName: string;
}

function inlineToRuns(
  nodes: InlineNode[],
  options: { size?: number; bold?: boolean; italics?: boolean } = {},
): TextRun[] {
  const size = options.size ?? BODY_SIZE;
  const runs: TextRun[] = [];

  for (const node of nodes) {
    if (node.type === "text") {
      runs.push(
        new TextRun({
          text: node.value,
          font: FONT_FAMILY,
          size,
          bold: options.bold,
          italics: options.italics,
          rightToLeft: true,
          color: "000000",
        }),
      );
    } else if (node.type === "bold") {
      runs.push(...inlineToRuns(node.children, { ...options, size, bold: true }));
    } else if (node.type === "italic") {
      runs.push(...inlineToRuns(node.children, { ...options, size, italics: true }));
    }
  }

  return runs;
}

function emptyParagraph(spacingAfter = 0): Paragraph {
  return new Paragraph({
    bidirectional: true,
    spacing: { after: spacingAfter, line: LINE_SPACING, lineRule: "auto" },
    children: [],
  });
}

function blockToParagraphs(block: BlockNode, isFirstBodyParagraph: boolean): Paragraph[] {
  switch (block.type) {
    case "heading": {
      const size = block.level <= 2 ? CHAPTER_TITLE_SIZE : SUBHEADING_SIZE;
      return [
        new Paragraph({
          bidirectional: true,
          alignment: AlignmentType.CENTER,
          spacing: { before: 240, after: 200, line: LINE_SPACING, lineRule: "auto" },
          heading: block.level === 1 ? HeadingLevel.HEADING_1 : HeadingLevel.HEADING_2,
          children: inlineToRuns(block.children, { size, bold: true }),
        }),
      ];
    }
    case "blockquote":
      return [
        new Paragraph({
          bidirectional: true,
          alignment: AlignmentType.BOTH,
          indent: { right: convertInchesToTwip(0.25) },
          spacing: { after: 120, line: LINE_SPACING, lineRule: "auto" },
          border: {
            right: { style: BorderStyle.SINGLE, size: 12, color: "888888", space: 8 },
            left: NO_BORDER,
            top: NO_BORDER,
            bottom: NO_BORDER,
          },
          children: inlineToRuns(block.children, { italics: true }),
        }),
      ];
    case "list":
      return block.items.map((item, index) => {
        const prefix = block.ordered ? `${index + 1}. ` : "• ";
        return new Paragraph({
          bidirectional: true,
          alignment: AlignmentType.BOTH,
          indent: { right: convertInchesToTwip(0.2) },
          spacing: { after: 60, line: LINE_SPACING, lineRule: "auto" },
          children: [
            new TextRun({
              text: prefix,
              font: FONT_FAMILY,
              size: BODY_SIZE,
              rightToLeft: true,
            }),
            ...inlineToRuns(item),
          ],
        });
      });
    case "paragraph":
    default:
      return [
        new Paragraph({
          bidirectional: true,
          alignment: AlignmentType.BOTH,
          indent: isFirstBodyParagraph ? undefined : { firstLine: FIRST_LINE_INDENT },
          spacing: { after: 0, line: LINE_SPACING, lineRule: "auto" },
          children: inlineToRuns(block.children),
        }),
      ];
  }
}

function decorativeRule(): Paragraph {
  return new Paragraph({
    bidirectional: true,
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 200 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: RULE_COLOR, space: 1 },
      top: NO_BORDER,
      left: NO_BORDER,
      right: NO_BORDER,
    },
    indent: {
      left: convertInchesToTwip(1.1),
      right: convertInchesToTwip(1.1),
    },
    children: [],
  });
}

function ornamentParagraph(text = "❖"): Paragraph {
  return new Paragraph({
    bidirectional: true,
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 120 },
    children: [
      new TextRun({
        text,
        font: FONT_FAMILY,
        size: 22,
        color: RULE_COLOR,
        rightToLeft: true,
      }),
    ],
  });
}

async function loadCoverImageData(coverImage?: string): Promise<Uint8Array | null> {
  if (!coverImage?.trim()) return null;

  try {
    if (typeof window !== "undefined") {
      const res = await fetch(coverImage);
      if (!res.ok) return null;
      return new Uint8Array(await res.arrayBuffer());
    }

    const fs = await import("fs");
    const path = await import("path");
    const relative = coverImage.replace(/^\//, "");
    const filePath = path.join(process.cwd(), "public", relative);
    if (!fs.existsSync(filePath)) return null;
    return new Uint8Array(fs.readFileSync(filePath));
  } catch {
    return null;
  }
}

function buildCoverImagePage(novel: NovelSettings, imageData: Uint8Array): Paragraph[] {
  const ext = novel.coverImage?.toLowerCase().endsWith(".jpg") || novel.coverImage?.toLowerCase().endsWith(".jpeg")
    ? "jpg"
    : "png";

  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new ImageRun({
          type: ext,
          data: imageData,
          transformation: {
            width: COVER_DISPLAY_WIDTH,
            height: COVER_DISPLAY_HEIGHT,
          },
          altText: {
            name: "cover",
            title: novel.title,
            description: `غلاف رواية ${novel.title}`,
          },
        }),
      ],
    }),
  ];
}

function buildTitlePage(novel: NovelSettings): Paragraph[] {
  const pages: Paragraph[] = [
    emptyParagraph(),
    emptyParagraph(),
    emptyParagraph(),
    ornamentParagraph("― ◆ ―"),
    emptyParagraph(),
  ];

  pages.push(decorativeRule());

  pages.push(
    new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.CENTER,
      spacing: { before: 280, after: novel.part ? 160 : 280 },
      children: [
        new TextRun({
          text: novel.title,
          font: FONT_FAMILY,
          size: TITLE_SIZE,
          bold: true,
          rightToLeft: true,
        }),
      ],
    }),
  );

  if (novel.part) {
    pages.push(
      new Paragraph({
        bidirectional: true,
        alignment: AlignmentType.CENTER,
        spacing: { after: 280 },
        children: [
          new TextRun({
            text: novel.part,
            font: FONT_FAMILY,
            size: PART_SIZE,
            color: "5C5346",
            rightToLeft: true,
          }),
        ],
      }),
    );
  }

  pages.push(decorativeRule());

  if (novel.volumeTitle) {
    pages.push(
      new Paragraph({
        bidirectional: true,
        alignment: AlignmentType.CENTER,
        spacing: { before: 360, after: 200 },
        children: [
          new TextRun({
            text: `« ${novel.volumeTitle} »`,
            font: FONT_FAMILY,
            size: VOLUME_SIZE,
            italics: true,
            color: "3F5D4A",
            rightToLeft: true,
          }),
        ],
      }),
    );
  }

  pages.push(emptyParagraph());
  pages.push(ornamentParagraph("· · ·"));
  pages.push(emptyParagraph());

  pages.push(
    new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.CENTER,
      spacing: { before: 200, after: 80 },
      children: [
        new TextRun({
          text: "المؤلف",
          font: FONT_FAMILY,
          size: 20,
          color: "7A7468",
          rightToLeft: true,
        }),
      ],
    }),
  );

  pages.push(
    new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: novel.author,
          font: FONT_FAMILY,
          size: AUTHOR_SIZE,
          bold: true,
          rightToLeft: true,
        }),
      ],
    }),
  );

  pages.push(emptyParagraph());
  pages.push(ornamentParagraph("― ◆ ―"));

  return pages;
}

/** Body only — titles live on the cover page, not above the narrative. */
function buildChapterParagraphs(chapter: Chapter, isFirstChapter: boolean): Paragraph[] {
  const paragraphs: Paragraph[] = [];

  if (!isFirstChapter) {
    paragraphs.push(
      new Paragraph({
        children: [],
        pageBreakBefore: true,
      }),
    );
  }

  if (!chapter.body.trim()) {
    paragraphs.push(
      new Paragraph({
        bidirectional: true,
        alignment: AlignmentType.BOTH,
        children: [
          new TextRun({
            text: "",
            font: FONT_FAMILY,
            size: BODY_SIZE,
            rightToLeft: true,
          }),
        ],
      }),
    );
    return paragraphs;
  }

  const blocks = parseMarkdownToBlocks(chapter.body);
  let firstBodyDone = false;

  for (const block of blocks) {
    const isFirstPara = !firstBodyDone && block.type === "paragraph";
    paragraphs.push(...blockToParagraphs(block, isFirstPara));
    if (block.type === "paragraph" || block.type === "list" || block.type === "blockquote") {
      firstBodyDone = true;
    }
  }

  return paragraphs;
}

export async function buildNovelDocument(input: WordExportInput): Promise<Document> {
  const { novel, chapters } = input;
  const published = [...chapters]
    .filter((c) => c.published)
    .sort((a, b) => a.chapterNumber - b.chapterNumber);

  const chapterChildren: Paragraph[] = [];
  published.forEach((chapter, index) => {
    chapterChildren.push(...buildChapterParagraphs(chapter, index === 0));
  });

  if (chapterChildren.length === 0) {
    chapterChildren.push(
      new Paragraph({
        bidirectional: true,
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: "لا توجد فصول منشورة للتصدير.",
            font: FONT_FAMILY,
            size: BODY_SIZE,
            rightToLeft: true,
          }),
        ],
      }),
    );
  }

  const coverData = await loadCoverImageData(novel.coverImage);
  const pageSize = {
    width: PAGE_WIDTH,
    height: PAGE_HEIGHT,
    orientation: PageOrientation.PORTRAIT,
  };
  const bodyMargins = {
    top: MARGIN_TOP,
    bottom: MARGIN_BOTTOM,
    right: MARGIN_INNER,
    left: MARGIN_OUTER,
  };

  const frontMatterSections = [
    ...(coverData
      ? [
          {
            properties: {
              page: {
                size: pageSize,
                margin: {
                  top: COVER_MARGIN,
                  bottom: COVER_MARGIN,
                  right: COVER_MARGIN,
                  left: COVER_MARGIN,
                },
              },
            },
            children: buildCoverImagePage(novel, coverData),
          },
        ]
      : []),
    {
      properties: {
        page: {
          size: pageSize,
          margin: bodyMargins,
        },
      },
      children: buildTitlePage(novel),
    },
  ];

  return new Document({
    creator: novel.author,
    title: novel.title,
    description: novel.description,
    styles: {
      default: {
        document: {
          run: {
            font: FONT_FAMILY,
            size: BODY_SIZE,
            rightToLeft: true,
            language: {
              value: "ar-SA",
              bidirectional: "ar-SA",
            },
          },
          paragraph: {
            alignment: AlignmentType.BOTH,
            spacing: {
              line: LINE_SPACING,
              lineRule: "auto",
              after: 0,
            },
          },
        },
      },
    },
    sections: [
      ...frontMatterSections,
      // Body chapters
      {
        properties: {
          page: {
            size: {
              width: PAGE_WIDTH,
              height: PAGE_HEIGHT,
              orientation: PageOrientation.PORTRAIT,
            },
            margin: {
              top: MARGIN_TOP,
              bottom: MARGIN_BOTTOM,
              right: MARGIN_INNER,
              left: MARGIN_OUTER,
            },
            pageNumbers: {
              start: 1,
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                bidirectional: true,
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: novel.title,
                    font: FONT_FAMILY,
                    size: HEADER_SIZE,
                    rightToLeft: true,
                    color: "555555",
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: FONT_FAMILY,
                    size: 20,
                  }),
                ],
              }),
            ],
          }),
        },
        children: chapterChildren,
      },
    ],
  });
}

export async function exportNovelToDocx(input: WordExportInput): Promise<WordExportResult> {
  const doc = await buildNovelDocument(input);
  const blob = await Packer.toBlob(doc);
  const fileName = `${sanitizeFileName(input.novel.title)}_${formatDateISO()}.docx`;
  return { blob, fileName };
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
