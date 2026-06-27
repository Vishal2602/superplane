import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import { toHtml } from "hast-util-to-html";

import { MERMAID_BLOCK_CLASS, parseNodeRefUrl, remarkMermaid, remarkNodeRefs } from "./markdownPlugins";

const schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    div: [...(defaultSchema.attributes?.div ?? []), ["className", MERMAID_BLOCK_CLASS]],
  },
};

function render(markdown: string): string {
  const tree = unified()
    .use(remarkParse)
    .use(remarkMermaid)
    .use(remarkNodeRefs)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeSanitize, schema)
    .runSync(unified().use(remarkParse).use(remarkMermaid).use(remarkNodeRefs).parse(markdown));
  return toHtml(tree);
}

describe("remarkMermaid", () => {
  it("rewrites mermaid fenced blocks into a marked div carrying the source", () => {
    const html = render("```mermaid\ngraph TD; A-->B\n```");
    expect(html).toContain(`class="${MERMAID_BLOCK_CLASS}"`);
    expect(html).toContain("graph TD; A--&#x3E;B");
    expect(html).not.toContain("```mermaid");
    expect(html).not.toContain("<pre>");
  });

  it("leaves non-mermaid code blocks untouched", () => {
    const html = render("```ts\nconst a = 1;\n```");
    expect(html).toContain("<pre>");
    expect(html).not.toContain(MERMAID_BLOCK_CLASS);
  });
});

describe("remarkNodeRefs", () => {
  it("turns @node tokens into #node: links", () => {
    const html = render("see @abc-123 please");
    expect(html).toContain('<a href="#node:abc-123">@abc-123</a>');
    expect(html).not.toMatch(/>see @abc-123/);
  });

  it("does not match email local parts", () => {
    const html = render("mail user@example.com today");
    expect(html).not.toContain("#node:example");
  });
});

describe("parseNodeRefUrl", () => {
  it("extracts the id from a node ref url", () => {
    expect(parseNodeRefUrl("#node:abc-123")).toBe("abc-123");
  });
  it("returns null for other urls", () => {
    expect(parseNodeRefUrl("https://example.com")).toBeNull();
    expect(parseNodeRefUrl("#node:")).toBeNull();
    expect(parseNodeRefUrl(undefined)).toBeNull();
  });
});
