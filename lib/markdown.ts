/**
 * Lightweight Markdown → structured tokens for Word export.
 * Supports: paragraphs, headings, bold, italic, lists, blockquotes.
 * Does not execute HTML.
 */

export type InlineNode =
  | { type: "text"; value: string }
  | { type: "bold"; children: InlineNode[] }
  | { type: "italic"; children: InlineNode[] };

export type BlockNode =
  | { type: "paragraph"; children: InlineNode[] }
  | { type: "heading"; level: number; children: InlineNode[] }
  | { type: "blockquote"; children: InlineNode[] }
  | { type: "list"; ordered: boolean; items: InlineNode[][] };

function parseInline(text: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  // Match **bold**, *italic*, or plain text runs
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }

    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push({
        type: "bold",
        children: [{ type: "text", value: token.slice(2, -2) }],
      });
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push({
        type: "italic",
        children: [{ type: "text", value: token.slice(1, -1) }],
      });
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push({ type: "text", value: text.slice(lastIndex) });
  }

  if (nodes.length === 0) {
    nodes.push({ type: "text", value: text });
  }

  return nodes;
}

function isHeading(line: string): { level: number; text: string } | null {
  const match = /^(#{1,6})\s+(.+)$/.exec(line);
  if (!match) return null;
  return { level: match[1].length, text: match[2].trim() };
}

function isUnorderedItem(line: string): string | null {
  const match = /^[-*+]\s+(.+)$/.exec(line);
  return match ? match[1] : null;
}

function isOrderedItem(line: string): string | null {
  const match = /^\d+\.\s+(.+)$/.exec(line);
  return match ? match[1] : null;
}

function isBlockquote(line: string): string | null {
  const match = /^>\s?(.*)$/.exec(line);
  return match ? match[1] : null;
}

export function parseMarkdownToBlocks(markdown: string): BlockNode[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: BlockNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i += 1;
      continue;
    }

    const heading = isHeading(line.trim());
    if (heading) {
      blocks.push({
        type: "heading",
        level: heading.level,
        children: parseInline(heading.text),
      });
      i += 1;
      continue;
    }

    const quoteText = isBlockquote(line.trim());
    if (quoteText !== null) {
      const quoteLines: string[] = [quoteText];
      i += 1;
      while (i < lines.length) {
        const next = isBlockquote(lines[i].trim());
        if (next === null) break;
        quoteLines.push(next);
        i += 1;
      }
      blocks.push({
        type: "blockquote",
        children: parseInline(quoteLines.join(" ")),
      });
      continue;
    }

    const unordered = isUnorderedItem(line.trim());
    if (unordered !== null) {
      const items: InlineNode[][] = [parseInline(unordered)];
      i += 1;
      while (i < lines.length) {
        const item = isUnorderedItem(lines[i].trim());
        if (item === null) break;
        items.push(parseInline(item));
        i += 1;
      }
      blocks.push({ type: "list", ordered: false, items });
      continue;
    }

    const ordered = isOrderedItem(line.trim());
    if (ordered !== null) {
      const items: InlineNode[][] = [parseInline(ordered)];
      i += 1;
      while (i < lines.length) {
        const item = isOrderedItem(lines[i].trim());
        if (item === null) break;
        items.push(parseInline(item));
        i += 1;
      }
      blocks.push({ type: "list", ordered: true, items });
      continue;
    }

    // Paragraph: gather consecutive non-empty, non-special lines
    const paraLines: string[] = [line];
    i += 1;
    while (i < lines.length) {
      const next = lines[i];
      if (!next.trim()) break;
      if (
        isHeading(next.trim()) ||
        isBlockquote(next.trim()) !== null ||
        isUnorderedItem(next.trim()) !== null ||
        isOrderedItem(next.trim()) !== null
      ) {
        break;
      }
      paraLines.push(next);
      i += 1;
    }

    blocks.push({
      type: "paragraph",
      children: parseInline(paraLines.join(" ").trim()),
    });
  }

  return blocks;
}
