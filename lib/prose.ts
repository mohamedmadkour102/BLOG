import type { Locale } from "@/lib/i18n";

/** Paragraphs longer than this are split for display. */
const MAX_PARAGRAPH = 650;
/** A split paragraph is closed at the first sentence end after this length. */
const TARGET_PARAGRAPH = 380;

const SENTENCE_END = /[.؟!…?]+["»”]?\s+/gu;

/** Some passages run for pages on commas alone; those break at a comma instead. */
const MAX_WITHOUT_STOP = 1000;
const NARRATIVE_COMMA =
  /[،,]\s+(?=(?:ثم|و?قال|و?قالت|و?قلت|فقال|فقالت|فقلت|سألت|سألني|بعد|وبعد|وعندما|عندما|وفي|then|and then|he said|she said|I said|puis|il a dit|j'ai dit)\s)/giu;
const ANY_COMMA = /[،,;؛]\s+/gu;

function breakAt(text: string, pattern: RegExp, target: number): string[] {
  const parts: string[] = [];
  let start = 0;
  for (const match of text.matchAll(pattern)) {
    const end = match.index + match[0].length;
    if (end - start < target || text.length - end < 80) continue;
    parts.push(text.slice(start, end).trim());
    start = end;
  }
  parts.push(text.slice(start).trim());
  return parts;
}

function splitRunOn(text: string): string[] {
  if (text.length <= MAX_WITHOUT_STOP) return [text];
  return breakAt(text, NARRATIVE_COMMA, TARGET_PARAGRAPH).flatMap((part) =>
    part.length <= MAX_WITHOUT_STOP ? [part] : breakAt(part, ANY_COMMA, MAX_PARAGRAPH),
  );
}

function isInsideQuote(text: string): boolean {
  const count = (pattern: RegExp) => (text.match(pattern) ?? []).length;
  return count(/«/g) > count(/»/g) || count(/“/g) > count(/”/g);
}

function splitLongParagraph(text: string): string[] {
  if (text.length <= MAX_PARAGRAPH) return [text];
  const parts: string[] = [];
  let start = 0;
  for (const match of text.matchAll(SENTENCE_END)) {
    const end = match.index + match[0].length;
    const chunk = text.slice(start, end);
    if (chunk.length < TARGET_PARAGRAPH) continue;
    // Keep a quotation whole, unless its closing mark is missing in the source.
    if (isInsideQuote(chunk) && chunk.length < MAX_PARAGRAPH * 2) continue;
    parts.push(chunk.trim());
    start = end;
  }
  const rest = text.slice(start).trim();
  if (rest) {
    if (parts.length > 0 && rest.length < 80) parts[parts.length - 1] += ` ${rest}`;
    else parts.push(rest);
  }
  return parts.flatMap(splitRunOn);
}

/** Adds paragraph breaks for comfortable reading. The wording never changes. */
export function toReadableParagraphs(body: string): string {
  return body
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .flatMap((line) => (/^(#|>|[-*+]\s|\d+\.\s)/.test(line) ? [line] : splitLongParagraph(line)))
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
