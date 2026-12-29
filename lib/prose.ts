import type { Locale } from "@/lib/i18n";

/** Paragraphs longer than this are split for display. */
const MAX_PARAGRAPH = 280;
/** A split paragraph is closed at the first sentence end after this length. */
const TARGET_PARAGRAPH = 170;
/** Some passages run for pages on commas alone; those break at a comma instead. */
const MAX_WITHOUT_STOP = 520;

const SENTENCE_END = /[.؟!…?]+["»”]?\s+/gu;
const NARRATIVE_COMMA =
  /[،,]\s+(?=(?:ثم|و?قال|و?قالت|و?قلت|فقال|فقالت|فقلت|سألت|سألني|بعد|وبعد|وعندما|عندما|وفي|then|and then|he said|she said|I said|puis|il a dit|j'ai dit)\s)/giu;
const ANY_COMMA = /[،,;؛]\s+/gu;

const QUOTE = /«[^»]+»|“[^”]+”|"[^"]+"/gu;

const SPEECH_BOUNDARY =
  /(?<=[».؟!….!?]["»”]?)\s+(?=(?:ف?و?ثم?\s*)?(?:قال|قلت|قالت|أجاب|أجابت|صمت|ضح[كت]|تنهد|همس|همست|نادى|نادت|صرخ|صرخت|ابتسم|ابتسمت|أومأ|أومأت|سألت|سأل|I said|He said|She said|I asked|He asked|She asked|Je dis|Il dit|Elle dit|Je demandai)\b)/giu;

const SCENE_START =
  /^(?:عدت|خرجت|دخلت|انطلقت|انطلقنا|ذهبت|ذهبنا|مشيت|توجهت|توجهنا|رجعت|رجعنا|نمت|استيقظت|قمت|مرت\s|بعد\s+(?:أيام|ساعات|شهور|سنوات|عدة)|في\s+اليوم|وفي\s+الصباح|وفي\s+اليوم|تجهزت|انطلقنا|I (?:went|returned|left|woke|rose)|We (?:went|set|left|arrived)|Days passed|Months passed|The next|Je (?:suis|sortis|rentrai|partis|me )|Nous (?:partîmes|arrivâmes)|Le lendemain|Des mois)/u;

const SCENE_BOUNDARY =
  /(?<=[.؟!…])\s+(?=(?:عدت|خرجت|دخلت|انطلقت|انطلقنا|ذهبت|ذهبنا|مشيت|توجهت|توجهنا|رجعت|رجعنا|نمت|استيقظت|قمت|مرت\s|بعد\s+(?:أيام|ساعات|شهور|سنوات)|في\s+اليوم\s|وفي\s+الصباح|وعندما\s+طال))/u;

const ATTRIBUTION =
  /(?:قال|قلت|قالت|قال لي|قلت له|قلت لها|وقال|فقالت|فقلت|سألت|سألته|سألتها|I said|He said|She said|I asked|Je dis|Il dit|Elle dit)[:：]?\s*$/u;

export interface ReadingBlock {
  kind: "heading" | "paragraph" | "dialogue" | "scene";
  text: string;
}

function breakAt(text: string, pattern: RegExp, target: number): string[] {
  const parts: string[] = [];
  let start = 0;
  for (const match of text.matchAll(pattern)) {
    const end = match.index + match[0].length;
    if (end - start < target || text.length - end < 70) continue;
    parts.push(text.slice(start, end).trim());
    start = end;
  }
  parts.push(text.slice(start).trim());
  return parts.filter(Boolean);
}

function splitByLength(text: string, limit: number): string[] {
  if (text.length <= limit) return [text];
  const parts: string[] = [];
  let rest = text;
  while (rest.length > limit) {
    const window = rest.slice(0, limit);
    const breakAtSpace = Math.max(window.lastIndexOf(" "), window.lastIndexOf("،"), window.lastIndexOf(","));
    const cut = breakAtSpace >= Math.floor(limit * 0.55) ? breakAtSpace + 1 : limit;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

function splitRunOn(text: string): string[] {
  if (text.length <= MAX_WITHOUT_STOP) return [text];
  return breakAt(text, NARRATIVE_COMMA, TARGET_PARAGRAPH)
    .flatMap((part) => (part.length <= MAX_WITHOUT_STOP ? [part] : breakAt(part, ANY_COMMA, TARGET_PARAGRAPH)))
    .flatMap((part) => splitByLength(part, MAX_PARAGRAPH + 80));
}

function isInsideQuote(text: string): boolean {
  const count = (pattern: RegExp) => (text.match(pattern) ?? []).length;
  return count(/«/g) > count(/»/g) || count(/“/g) > count(/”/g) || count(/"/g) % 2 === 1;
}

function splitLongParagraph(text: string): string[] {
  if (text.length <= MAX_PARAGRAPH) return [text];
  const parts: string[] = [];
  let start = 0;
  for (const match of text.matchAll(SENTENCE_END)) {
    const end = match.index + match[0].length;
    const chunk = text.slice(start, end);
    if (chunk.length < TARGET_PARAGRAPH) continue;
    if (isInsideQuote(chunk) && chunk.length < MAX_PARAGRAPH * 2) continue;
    parts.push(chunk.trim());
    start = end;
  }
  const rest = text.slice(start).trim();
  if (rest) {
    if (parts.length > 0 && rest.length < 70) parts[parts.length - 1] += ` ${rest}`;
    else parts.push(rest);
  }
  return (parts.length > 0 ? parts : [text]).flatMap(splitRunOn);
}

function splitByPattern(text: string, pattern: RegExp): string[] {
  return text
    .split(pattern)
    .map((part) => part.trim())
    .filter(Boolean);
}

function splitLongDialogue(text: string): string[] {
  if (text.length <= 420) return [text];
  const parts = splitLongParagraph(text);
  if (parts.length <= 1) return [text];
  return parts;
}

function looksLikeDialogueLine(text: string): boolean {
  if (/^[«“"]/.test(text)) return true;
  const lead = text.split(/[«“"]/)[0]?.trim() ?? "";
  if (lead && ATTRIBUTION.test(lead) && text.length <= 520) return true;
  const quotes = [...text.matchAll(QUOTE)];
  const quoteLen = quotes.reduce((sum, match) => sum + match[0].length, 0);
  return quotes.length > 0 && quoteLen >= text.length * 0.55;
}

function splitQuotes(text: string): ReadingBlock[] {
  const blocks: ReadingBlock[] = [];
  let last = 0;
  for (const match of text.matchAll(QUOTE)) {
    const before = text.slice(last, match.index).trim();
    const quote = match[0];
    const speech = quote.length >= 72 || text.length <= 220;
    if (!speech) {
      continue;
    }
    if (before) {
      if (ATTRIBUTION.test(before) || before.length <= 72) {
        for (const part of splitLongDialogue(`${before} ${quote}`.trim())) {
          blocks.push({ kind: "dialogue", text: part });
        }
      } else {
        blocks.push({ kind: "paragraph", text: before });
        for (const part of splitLongDialogue(quote)) {
          blocks.push({ kind: "dialogue", text: part });
        }
      }
    } else {
      for (const part of splitLongDialogue(quote)) {
        blocks.push({ kind: "dialogue", text: part });
      }
    }
    last = match.index + match[0].length;
  }
  if (blocks.length === 0) return [{ kind: "paragraph", text }];
  let after = text.slice(last).trim();
  const punct = after.match(/^[.,،؛:!?؟…]+/);
  if (punct && blocks.length > 0 && blocks[blocks.length - 1].kind === "dialogue") {
    blocks[blocks.length - 1] = {
      kind: "dialogue",
      text: `${blocks[blocks.length - 1].text}${punct[0]}`,
    };
    after = after.slice(punct[0].length).trim();
  }
  if (after) {
    QUOTE.lastIndex = 0;
    if (QUOTE.test(after)) {
      QUOTE.lastIndex = 0;
      blocks.push(...splitQuotes(after));
    } else if (
      blocks.length > 0 &&
      blocks[blocks.length - 1].kind === "dialogue" &&
      after.length < 42 &&
      !SCENE_START.test(after)
    ) {
      blocks[blocks.length - 1] = {
        kind: "dialogue",
        text: `${blocks[blocks.length - 1].text} ${after}`.trim(),
      };
    } else {
      blocks.push({ kind: "paragraph", text: after });
    }
  }
  return blocks.length > 0 ? blocks : [{ kind: "paragraph", text }];
}

function glueLeadingPunctuation(blocks: ReadingBlock[]): ReadingBlock[] {
  const glued: ReadingBlock[] = [];
  for (const block of blocks) {
    const match = block.kind === "heading" || block.kind === "scene" ? null : block.text.match(/^([.,،؛:!?؟…]+)\s*(.*)$/u);
    const previous = glued[glued.length - 1];
    if (match && previous && previous.kind !== "heading" && previous.kind !== "scene") {
      glued[glued.length - 1] = { ...previous, text: `${previous.text}${match[1]}` };
      if (match[2]) glued.push({ ...block, text: match[2] });
      continue;
    }
    glued.push(block);
  }
  return glued;
}

function isAttributionLine(text: string): boolean {
  return ATTRIBUTION.test(text) || /(?:said|asked|replied|قلت|قال|قالت|dis|dit|demandai)[:：,]?\s*$/iu.test(text);
}

function coalesceBlocks(blocks: ReadingBlock[]): ReadingBlock[] {
  const merged: ReadingBlock[] = [];
  for (const block of blocks) {
    const previous = merged[merged.length - 1];
    if (!previous || block.kind === "heading" || block.kind === "scene" || previous.kind === "heading" || previous.kind === "scene") {
      merged.push(block);
      continue;
    }
    if (previous.kind === "paragraph" && block.kind === "dialogue" && (isAttributionLine(previous.text) || previous.text.length <= 48)) {
      merged[merged.length - 1] = { kind: "dialogue", text: `${previous.text} ${block.text}`.trim() };
      continue;
    }
    if (previous.kind === "paragraph" && block.kind === "paragraph" && previous.text.length < 80) {
      merged[merged.length - 1] = { kind: "paragraph", text: `${previous.text} ${block.text}`.trim() };
      continue;
    }
    if (previous.kind === "paragraph" && block.kind === "paragraph" && /[,،;؛]$/.test(previous.text) && previous.text.length < 140 && block.text.length < 140) {
      merged[merged.length - 1] = { kind: "paragraph", text: `${previous.text} ${block.text}`.trim() };
      continue;
    }
    if (previous.kind === "dialogue" && block.kind === "paragraph" && block.text.length < 48 && !SCENE_START.test(block.text)) {
      merged[merged.length - 1] = { kind: "dialogue", text: `${previous.text} ${block.text}`.trim() };
      continue;
    }
    merged.push(block);
  }
  return merged;
}

function expandParagraph(text: string): ReadingBlock[] {
  const pieces = splitByPattern(text, SPEECH_BOUNDARY).flatMap((part) => splitByPattern(part, SCENE_BOUNDARY));
  const blocks = pieces.flatMap((piece) => {
    if (!looksLikeDialogueLine(piece)) {
      return splitLongParagraph(piece).map((part) => ({ kind: "paragraph" as const, text: part }));
    }
    return splitQuotes(piece).flatMap((block) => {
      if (block.kind === "dialogue") return [block];
      return splitLongParagraph(block.text).map((part) => ({ kind: "paragraph" as const, text: part }));
    });
  });
  return glueLeadingPunctuation(blocks);
}

function sourceLines(body: string): string[] {
  return body
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

/** Display-only structure: shorter paragraphs, dialogue on its own line, scene pauses. Wording stays the same. */
export function toReadingBlocks(body: string): ReadingBlock[] {
  const blocks: ReadingBlock[] = [];
  let proseSinceScene = 0;

  for (const line of sourceLines(body)) {
    if (/^#{1,6}\s/.test(line)) {
      blocks.push({ kind: "heading", text: line });
      proseSinceScene = 0;
      continue;
    }
    if (/^([-*_]\s*){3,}$/.test(line)) {
      blocks.push({ kind: "scene", text: "" });
      proseSinceScene = 0;
      continue;
    }

    const plain = line.replace(/^>\s?/, "");
    const startsScene = SCENE_START.test(plain);
    if (startsScene && proseSinceScene >= 420 && blocks.length > 0 && blocks[blocks.length - 1].kind !== "scene") {
      blocks.push({ kind: "scene", text: "" });
      proseSinceScene = 0;
    }

    const expanded = /^>\s?/.test(line)
      ? [{ kind: "paragraph" as const, text: plain }]
      : expandParagraph(plain);

    for (const block of expanded) {
      blocks.push(block);
      if (block.kind !== "heading") proseSinceScene += block.text.length;
    }
  }

  return coalesceBlocks(glueLeadingPunctuation(blocks));
}

/** Adds paragraph breaks for comfortable reading. The wording never changes. */
export function toReadableParagraphs(body: string): string {
  return toReadingBlocks(body)
    .map((block) => {
      if (block.kind === "scene") return "---";
      if (block.kind === "dialogue") return `> ${block.text}`;
      return block.text;
    })
    .join("\n\n");
}

/** Repairs the quote marks and spacing left behind by the translation tool. */
export function cleanTranslation(body: string, locale: Locale): string {
  const [open, close] = locale === "fr" ? ["« ", " »"] : ["“", "”"];
  return body
    .replace(/&quot;|&#34;/g, '"')
    .replace(/&#39;|&apos;/g, "’")
    .replace(/&amp;/g, "&")
    .split("\n")
    .map((line) => {
      const paired = line.replace(/"([^"]*)"/g, (_, inner: string) => {
        const text = inner.trim();
        return text ? `${open}${text}${close}` : "";
      });
      return paired.replace(/[ \t]+([.,])/g, "$1").replace(/[ \t]{2,}/g, " ");
    })
    .join("\n");
}
