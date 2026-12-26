import type { ReactNode } from "react";

const INLINE_MARKDOWN = /\*\*([^*]+)\*\*|__([^_]+)__|`([^`]+)`|\*([^*]+)\*|_([^_]+)_|\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g;

function renderInline(text: string): ReactNode[] {
  const content: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(INLINE_MARKDOWN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) content.push(text.slice(lastIndex, index));

    if (match[1] || match[2]) {
      content.push(<strong key={`strong-${index}`}>{match[1] ?? match[2]}</strong>);
    } else if (match[3]) {
      content.push(
        <code key={`inline-code-${index}`} className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.9em]">
          {match[3]}
        </code>,
      );
    } else if (match[4] || match[5]) {
      content.push(<em key={`em-${index}`}>{match[4] ?? match[5]}</em>);
    } else if (match[6] && match[7]) {
      const href = match[7];
      const safeHref = href.startsWith("https://") || (href.startsWith("/") && !href.startsWith("//"));
      content.push(
        safeHref ? (
          <a
            key={`link-${index}`}
            href={href}
            className="break-all text-primary underline underline-offset-2"
            {...(href.startsWith("https://") ? { target: "_blank", rel: "noreferrer noopener" } : {})}
          >
            {match[6]}
          </a>
        ) : (
          match[6]
        ),
      );
    }

    lastIndex = index + match[0].length;
  }

  if (lastIndex < text.length) content.push(text.slice(lastIndex));
  return content;
}

function splitTableRow(line: string) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
}

function lineAt(lines: string[], index: number) {
  return lines[index] ?? "";
}

function isTableSeparator(line: string) {
  const cells = splitTableRow(line);
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function isBlockStart(lines: string[], index: number) {
  const line = lines[index] ?? "";
  return (
    /^\s*```/.test(line) ||
    /^#{1,6}\s+/.test(line) ||
    /^\s*[-*+]\s+/.test(line) ||
    /^\s*\d+[.)]\s+/.test(line) ||
    /^\s*>\s?/.test(line) ||
    (line.includes("|") && index + 1 < lines.length && isTableSeparator(lineAt(lines, index + 1)))
  );
}

export function MarkdownMessage({ content }: { content: string }) {
  const lines = content.replace(/\r\n?/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lineAt(lines, index);
    if (!line.trim()) {
      index += 1;
      continue;
    }

    if (/^\s*```/.test(line)) {
      const language = line.trim().slice(3).trim();
      index += 1;
      const codeLines: string[] = [];
      while (index < lines.length && !/^\s*```/.test(lineAt(lines, index))) {
        codeLines.push(lineAt(lines, index));
        index += 1;
      }
      if (index < lines.length) index += 1;
      blocks.push(
        <pre key={`code-${blocks.length}`} className="max-w-full overflow-x-auto rounded-xl bg-muted p-3 text-xs leading-6 sm:p-4 sm:text-sm">
          <code className={language ? `language-${language}` : undefined}>{codeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const level = heading[1]?.length ?? 1;
      const text = (heading[2] ?? "").replace(/\s+#+\s*$/, "");
      const Heading = level <= 2 ? "h3" : "h4";
      blocks.push(
        <Heading key={`heading-${blocks.length}`} className="font-display text-base font-bold leading-snug text-foreground sm:text-lg">
          {renderInline(text)}
        </Heading>,
      );
      index += 1;
      continue;
    }

    if (line.includes("|") && index + 1 < lines.length && isTableSeparator(lineAt(lines, index + 1))) {
      const headers = splitTableRow(line);
      index += 2;
      const rows: string[][] = [];
      while (index < lines.length && lineAt(lines, index).includes("|") && lineAt(lines, index).trim()) {
        rows.push(splitTableRow(lineAt(lines, index)));
        index += 1;
      }
      blocks.push(
        <div key={`table-${blocks.length}`} className="max-w-full overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-max border-collapse text-left text-xs sm:text-sm">
            <thead className="bg-muted/70">
              <tr>
                {headers.map((cell, cellIndex) => (
                  <th key={cellIndex} scope="col" className="border-b border-border px-3 py-2.5 font-semibold sm:px-4">
                    {renderInline(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="align-top even:bg-muted/30">
                  {headers.map((_, cellIndex) => (
                    <td key={cellIndex} className="border-t border-border px-3 py-2.5 sm:px-4">
                      {renderInline(row[cellIndex] ?? "")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    const unordered = line.match(/^\s*[-*+]\s+(.+)$/);
    const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/);
    if (unordered || ordered) {
      const isOrdered = Boolean(ordered);
      const items: string[] = [];
      while (index < lines.length) {
        const item = lineAt(lines, index).match(
          isOrdered ? /^\s*\d+[.)]\s+(.+)$/ : /^\s*[-*+]\s+(.+)$/,
        );
        if (!item) break;
        items.push(item[1] ?? "");
        index += 1;
      }
      const List = isOrdered ? "ol" : "ul";
      blocks.push(
        <List
          key={`list-${blocks.length}`}
          className={isOrdered ? "list-decimal space-y-1 pl-6 marker:text-muted-foreground" : "list-disc space-y-1 pl-6 marker:text-muted-foreground"}
        >
          {items.map((item, itemIndex) => (
            <li key={itemIndex} className="pl-1">
              {renderInline(item)}
            </li>
          ))}
        </List>,
      );
      continue;
    }

    if (/^\s*>\s?/.test(line)) {
      const quoteLines: string[] = [];
      while (index < lines.length && /^\s*>\s?/.test(lineAt(lines, index))) {
        quoteLines.push(lineAt(lines, index).replace(/^\s*>\s?/, ""));
        index += 1;
      }
      blocks.push(
        <blockquote key={`quote-${blocks.length}`} className="border-l-2 border-primary/40 pl-3 text-muted-foreground">
          {quoteLines.map((quoteLine) => renderInline(quoteLine))}
        </blockquote>,
      );
      continue;
    }

    const paragraphLines = [line.trim()];
    index += 1;
    while (index < lines.length && lineAt(lines, index).trim() && !isBlockStart(lines, index)) {
      paragraphLines.push(lineAt(lines, index).trim());
      index += 1;
    }
    blocks.push(<p key={`paragraph-${blocks.length}`}>{renderInline(paragraphLines.join(" "))}</p>);
  }

  return <div className="min-w-0 space-y-3 break-words text-sm leading-7 [overflow-wrap:anywhere]">{blocks}</div>;
}
