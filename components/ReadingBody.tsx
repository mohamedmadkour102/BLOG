import type { ReadingBlock } from "@/lib/prose";

export function ReadingBody({ blocks }: { blocks: ReadingBlock[] }) {
  if (blocks.length === 0) {
    return <p className="text-[var(--muted)]">هذا الفصل لا يحتوي على محتوى بعد.</p>;
  }

  return (
    <div className="prose-novel">
      {blocks.map((block, index) => {
        if (block.kind === "heading") {
          const text = block.text.replace(/^#{1,6}\s+/, "");
          const level = block.text.startsWith("###") ? 3 : 2;
          return level === 3 ? <h3 key={index}>{text}</h3> : <h2 key={index}>{text}</h2>;
        }
        if (block.kind === "scene") {
          return <hr key={index} />;
        }
        if (block.kind === "dialogue") {
          return (
            <blockquote key={index}>
              <p>{block.text}</p>
            </blockquote>
          );
        }
        return <p key={index}>{block.text}</p>;
      })}
    </div>
  );
}
