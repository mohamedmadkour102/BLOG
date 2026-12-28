import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const transcript = path.join(
  process.env.USERPROFILE || "",
  ".cursor",
  "projects",
  "c-Users-Lenovo-source-repos-SCIA-EventService-Backend",
  "agent-transcripts",
  "5af1f6fe-f108-40c1-b106-e99572b0916f",
  "5af1f6fe-f108-40c1-b106-e99572b0916f.jsonl",
);

const rawLine = fs.readFileSync(transcript, "utf8").split(/\n/).find((l) => l.includes("الكرسي"));
const payload = JSON.parse(rawLine);
const full = payload.message.content.map((c) => c.text).join("\n");
const start = full.indexOf("مقدمة");
const end = full.indexOf("عايزك تعمل ملف");
let text = full.slice(start, end).replace(/\r/g, "");

text = text
  .replace(/ا([أإآ])ل/g, "ال$1")
  .replace(/اال/g, "الا")
  .replace(/هللا/g, "الله")
  .replace(/االله/g, "الله")
  .replace(/جسلتنا/g, "جلستنا")
  .replace(/يتبع\s*ألفه محمد وألفه أتباعه/g, " ")
  .replace(/يتبعأل\s*ُ?\s*فه محمد وألِفه أتباعه/g, " ")
  .replace(/[ \t]*\n[ \t]*/g, " ")
  .replace(/[ ]{2,}/g, " ")
  .replace(/\s+\.\.\.+/g, "…")
  .trim();

const verbs =
  "قال|قلت|قالت|قالوا|أجاب|أجابت|سأل|سألت|صمت|صمتت|ضحك|ضحكت|تبسم|تبسمت|ابتسم|ابتسمت|نادى|نادت|رد|ردت|أضاف|أضافت|همس|همست|هتف|هتفت|اعترض|تابع|أكملت|أكمل";

function punctuate(body) {
  let s = body.replace(/\s+/g, " ").trim();
  s = s.replace(/([.؟!…])(?=\S)/g, "$1 ");
  s = s.replace(/،(?=\S)/g, "، ");
  const whole = `(?<![\\u0600-\\u06FF])((?:و|ف|ثم)?(?:${verbs}))(?![\\u0600-\\u06FF])`;
  s = s.replace(new RegExp(`(?<=\\S{12})\\s+${whole}(?=\\s)`, "gu"), ". $1");
  s = s.replace(/\.\s*\./g, ".");
  s = s.replace(new RegExp(`${whole}(?!:)\\s+(?=\\S)`, "gu"), "$1: ");
  return s.replace(/\s+/g, " ").trim();
}

const MAX = 420;
function paragraphs(body) {
  const bits = body.split(
    /(?<=[.؟!…])\s+|(?<=\S)\s+(?=(?:قال|قلت|قالت|ضحك|ضحكت|تبسم|تبسمت|ابتسم|ابتسمت|صمت|صمتت):)/u,
  )
    .map((p) => p.trim())
    .filter(Boolean);
  const out = [];
  let buf = "";
  for (const bit of bits) {
    if (!buf) {
      buf = bit;
      continue;
    }
    const next = `${buf} ${bit}`;
    const breakHere =
      next.length > MAX ||
      /^(?:قال|قلت|قالت|ضحك|ضحكت|تبسم|تبسمت|صمت|صمتت)[:：]/u.test(bit);
    if (breakHere) {
      out.push(buf);
      buf = bit;
    } else buf = next;
  }
  if (buf) out.push(buf);
  return out.join("\n\n");
}

function sliceBetween(source, from, to) {
  const a = source.indexOf(from);
  const b = to ? source.indexOf(to, a + from.length) : source.length;
  return source.slice(a, b === -1 ? source.length : b).trim();
}

const introRaw = sliceBetween(text, "مقدمة", "الفصل الأول").replace(/^مقدمة\s*/, "");
const ch1Raw = sliceBetween(text, "الفصل الأول", "الفصل الثان").replace(/^الفصل الأول\s*/, "");
const ch2Raw = text.slice(text.search(/الفصل الثان/)).replace(/^الفصل الثان\S*\s*/, "");

const chapters = [
  { n: 1, slug: "muqaddima", title: "مقدمة", body: introRaw },
  { n: 2, slug: "al-maidah", title: "المائدة الإبراهيمية", body: ch1Raw.replace(/^المائدة\s+\S*\s*/, "") },
  { n: 3, slug: "al-fasl-althani", title: "الفصل الثاني", body: ch2Raw },
];

const outDir = path.join(root, "content", "ibrahimi", "chapters");
fs.mkdirSync(outDir, { recursive: true });
for (const file of fs.readdirSync(outDir)) fs.unlinkSync(path.join(outDir, file));

for (const ch of chapters) {
  const cleaned = punctuate(ch.body).replace(/^[ةي]\s*/u, "");
  const body = paragraphs(cleaned)
    .split("\n\n")
    .map((p) => p.trim())
    .filter((p) => p.length > 12)
    .map((p) => {
      const t = p.replace(/[،\s]+$/u, "");
      return /[.؟!…]$/u.test(t) ? t : `${t}.`;
    })
    .join("\n\n");
  const md = `---
title: ${ch.title}
slug: ${ch.slug}
chapterNumber: ${ch.n}
published: true
---

## ${ch.title}

${body}
`;
  const name = `${String(ch.n).padStart(3, "0")}-${ch.slug}.md`;
  fs.writeFileSync(path.join(outDir, name), md, "utf8");
  console.log(name, body.length);
}
