import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import matter from "gray-matter";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const srcDir = path.join(root, "content", "chapters");
const outDir = path.join(root, "content", "chapters-edited");

const SPEECH_BOUNDARY =
  /(?<=[».؟!\.…]["»]?)\s+(?=(?:ف?و?ثم?\s*)?(?:قال|قلت|قالت|أجاب|أجابت|صمت|ضح[كت]|تنهد|همس|همست|نادى|نادت|صرخ|صرخت|ابتسم|ابتسمت|أومأ|أومأت)(?:\s|[:：]|$))/u;

const SCENE_BOUNDARY =
  /(?<=[.؟!…])\s+(?=(?:عدت|خرجت|دخلت|انطلقت|انطلقنا|ذهبت|ذهبنا|مشيت|توجهت|توجهنا|رجعت|رجعنا|نمت|استيقظت|قمت|مرت\s|بعد\s+(?:أيام|ساعات|شهور|سنوات)|في\s+اليوم\s|وفي\s+الصباح|وعندما\s+طال))/u;

const MAX_PARAGRAPH = 380;

function splitLongAtSentences(text, max = MAX_PARAGRAPH) {
  if (text.length <= max) return [text];
  const sentences = text.split(/(?<=[.؟!…])\s+/u).filter(Boolean);
  if (sentences.length <= 1) return [text];

  const out = [];
  let buf = "";
  for (const sentence of sentences) {
    if (!buf) {
      buf = sentence;
      continue;
    }
    const next = `${buf} ${sentence}`;
    if (next.length <= max) buf = next;
    else {
      out.push(buf);
      buf = sentence;
    }
  }
  if (buf) out.push(buf);
  return out;
}

function splitParagraph(para) {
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

    const rebuilt = [];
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

function restructureProse(body) {
  const normalized = body.replace(/\r\n/g, "\n").trim();
  if (!normalized) return "";

  const sourceParas = normalized
    .split(/\n\s*\n/)
    .map((p) => p.replace(/[ \t]*\n[ \t]*/g, " ").replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const result = [];
  for (const para of sourceParas) {
    result.push(...splitParagraph(para));
  }
  return result.join("\n\n");
}

function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const files = fs.readdirSync(srcDir).filter((f) => f.endsWith(".md"));

  for (const file of files) {
    const raw = fs.readFileSync(path.join(srcDir, file), "utf8");
    const { data, content } = matter(raw);
    const editedBody = restructureProse(content);
    const out = matter.stringify(editedBody + "\n", data);
    fs.writeFileSync(path.join(outDir, file), out, "utf8");

    const before = content.split(/\n\s*\n/).filter((p) => p.trim()).length;
    const after = editedBody.split(/\n\s*\n/).filter((p) => p.trim()).length;
    console.log(`${file}: paragraphs ${before} → ${after}`);
  }

  console.log("EDITED_CHAPTERS_OK");
}

main();
