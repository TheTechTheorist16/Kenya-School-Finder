import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MarkdownMessage } from "../src/components/Assistant/MarkdownMessage";

describe("MarkdownMessage", () => {
  it("renders headings, bold text, and spaced unordered lists", () => {
    const html = renderToStaticMarkup(
      <MarkdownMessage content={"## Schools\n\n**Alliance High School** offers:\n- Biology\n- Chemistry"} />,
    );

    expect(html).toContain("<h3");
    expect(html).toContain("<strong>Alliance High School</strong>");
    expect(html).toContain("<ul");
    expect(html).toContain("<li");
  });

  it("renders horizontally scrollable tables and code blocks safely", () => {
    const html = renderToStaticMarkup(
      <MarkdownMessage
        content={"| School | County |\n| --- | --- |\n| Alliance | Kiambu |\n\n```text\nST1042\n```"}
      />,
    );

    expect(html).toContain("overflow-x-auto");
    expect(html).toContain("<th");
    expect(html).toContain("<pre");
    expect(html).toContain("<code");
    expect(html).toContain("ST1042");
  });

  it("does not render unsafe markdown links as anchors", () => {
    const html = renderToStaticMarkup(
      <MarkdownMessage content="[not safe](javascript:alert(1))" />,
    );

    expect(html).not.toContain("<a");
    expect(html).toContain("not safe");
  });
});
