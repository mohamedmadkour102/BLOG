import fs from "fs";
import path from "path";
import { exportNovelToDocx } from "../lib/word-export";
import { getNovelSettings } from "../lib/novel";
import { getPublishedChapters, getAllChapters } from "../lib/chapters";

async function main() {
  const novel = getNovelSettings();
  const published = getPublishedChapters();
  const all = getAllChapters();

  console.log("Novel:", novel.title);
  console.log(
    "All chapters:",
    all.map((c) => `${c.chapterNumber}:${c.slug}:published=${c.published}`).join(", "),
  );
  console.log("Published count:", published.length);

  if (!all.some((c) => !c.published)) {
    throw new Error("Expected at least one unpublished chapter in fixtures");
  }
  if (published.some((c) => c.slug === "chapter-003")) {
    throw new Error("Unpublished chapter leaked into published list");
  }
  if (published.length < 2) {
    throw new Error("Expected at least two published chapters");
  }

  const { blob, fileName } = await exportNovelToDocx({ novel, chapters: published });
  const buffer = Buffer.from(await blob.arrayBuffer());
  const outDir = path.join(process.cwd(), ".tmp");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, fileName);
  fs.writeFileSync(outPath, buffer);

  // DOCX files are ZIP archives (PK\x03\x04)
  if (buffer[0] !== 0x50 || buffer[1] !== 0x4b) {
    throw new Error("Output is not a valid ZIP/DOCX (missing PK header)");
  }
  if (buffer.length < 5000) {
    throw new Error(`DOCX unexpectedly small: ${buffer.length} bytes`);
  }

  console.log("DOCX written:", outPath);
  console.log("DOCX size bytes:", buffer.length);
  console.log("File name:", fileName);
  console.log("WORD_EXPORT_OK");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
