/**
 * Restructures run-on Arabic narrative into shorter paragraphs
 * without changing wording — only inserts paragraph breaks.
 */

const SPEECH_BOUNDARY =
  /(?<=[».؟!\.…]["»]?)\s+(?=(?:ف?و?ثم?\s*)?(?:قال|قلت|قالت|أجاب|أجابت|صمت|ضح[كت]|تنهد|همس|همست|نادى|نادت|صرخ|صرخت|ابتسم|ابتسمت|أومأ|أومأت)(?:\s|[:：]|$))/u;

const SCENE_BOUNDARY =
  /(?<=[.؟!…])\s+(?=(?:عدت|خرجت|دخلت|انطلقت|انطلقنا|ذهبت|ذهبنا|مشيت|توجهت|توجهنا|رجعت|رجعنا|نمت|استيقظت|قمت|مرت\s|بعد\s+(?:أيام|ساعات|شهور|سنوات)|في\s+اليوم\s|وفي\s+الصباح|وعندما\s+طال))/u;

const MAX_PARAGRAPH = 380;

function splitLongAtSentences(text: string, max = MAX_PARAGRAPH): string[] {
  if (text.length <= max) return [text];

  const sentences = text.split(/(?<=[.؟!…])\s+/u).filter(Boolean);
  if (sentences.length <= 1) return [text];

  const out: string[] = [];
  let buf = "";

  for (const sentence of sentences) {
    if (!buf) {
      buf = sentence;
      continue;
    }
    const next = `${buf} ${sentence}`;
    if (next.length <= max) {
      buf = next;
    } else {
      out.push(buf);
      buf = sentence;
    }
  }
  if (buf) out.push(buf);
  return out;
}

function splitParagraph(para: string): string[] {
  let parts = [para.trim()].filter(Boolean);

  parts = parts.flatMap((p) =>
    p
      .split(SPEECH_BOUNDARY)
      .map((s) => s.trim())
      .filter(Boolean),
  );

  parts = parts.flatMap((p) =>
    p
      .split(SCENE_BOUNDARY)
      .map((s) => s.trim())
      .filter(Boolean),
  );

  // Split AFTER dialogue close + optional punctuation — never consume the punctuation
  parts = parts.flatMap((p) => {
    const dialogueSplit = p.split(/(?<=»[.،؟!]?)\s+(?=\S)/u);
    if (dialogueSplit.length < 2) return [p];

    const rebuilt: string[] = [];
    for (const raw of dialogueSplit) {
      const chunk = raw.trim();
      if (!chunk) continue;
      if (
        rebuilt.length > 0 &&
        chunk.length < 60 &&
        !/^(?:ف?و?ثم?\s*)?(?:قال|قلت|قالت)/u.test(chunk)
      ) {
        rebuilt[rebuilt.length - 1] = `${rebuilt[rebuilt.length - 1]} ${chunk}`;
      } else {
        rebuilt.push(chunk);
      }
    }
    return rebuilt;
  });

  return parts.flatMap((p) => splitLongAtSentences(p));
}

/** Returns body text with contextual paragraph breaks; wording unchanged. */
export function restructureProse(body: string): string {
  const normalized = body.replace(/\r\n/g, "\n").trim();
  if (!normalized) return "";

  const sourceParas = normalized
    .split(/\n\s*\n/)
    .map((p) => p.replace(/[ \t]*\n[ \t]*/g, " ").replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const result: string[] = [];
  for (const para of sourceParas) {
    result.push(...splitParagraph(para));
  }

  return result.join("\n\n");
}
