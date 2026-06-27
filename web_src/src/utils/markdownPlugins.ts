import { SKIP, visit } from "unist-util-visit";
import type { Link, Root, Text } from "mdast";

/**
 * URL scheme used to encode `@node` references as markdown links so they flow
 * through the standard remark -> rehype-sanitize pipeline untouched (a bare
 * fragment whose first special character is `#`, so sanitize treats it as a
 * safe in-page link rather than an unknown protocol). The markdown renderer
 * detects this prefix and swaps the anchor for an interactive `NodeChip`.
 */
export const NODE_REF_URL_PREFIX = "#node:";

/** CSS class marking the `<div>` that wraps a rendered mermaid diagram. */
export const MERMAID_BLOCK_CLASS = "mermaid-diagram";

// A node id is a run of alphanumerics that may contain interior `-`/`_`. The
// leading look-behind prevents matching the local part of emails like
// `user@example.com` (where `@` is preceded by a word char) and double `@@`.
const NODE_REF_RE = /(?<![\w@])@([A-Za-z0-9](?:[A-Za-z0-9_-]*[A-Za-z0-9])?)/g;

/** Extract the node id from a `#node:<id>` url, or `null` if it isn't one. */
export function parseNodeRefUrl(url: string | null | undefined): string | null {
  if (!url || !url.startsWith(NODE_REF_URL_PREFIX)) return null;
  const id = url.slice(NODE_REF_URL_PREFIX.length);
  return id.length > 0 ? id : null;
}

/**
 * Remark plugin: rewrite ```` ```mermaid ```` fenced code blocks into a
 * `<div class="mermaid-diagram">` carrying the raw diagram source as its text
 * child. The markdown renderer maps that div to the interactive `MermaidDiagram`
 * component. Changing the node type away from `code` ensures mdast-util-to-hast
 * honours the `hName`/`hChildren` overrides instead of emitting `<pre><code>`.
 */
export function remarkMermaid() {
  return (tree: Root) => {
    visit(tree, "code", (node) => {
      if (node.lang !== "mermaid") return;
      const source = node.value;
      const mutable = node as unknown as {
        type: string;
        data?: Record<string, unknown>;
      };
      mutable.type = "mermaidDiagram";
      mutable.data = {
        ...(mutable.data ?? {}),
        hName: "div",
        hProperties: { className: [MERMAID_BLOCK_CLASS] },
        hChildren: [{ type: "text", value: source }],
      };
    });
  };
}

/**
 * Remark plugin: replace inline `@<nodeId>` tokens in text with markdown link
 * nodes pointing at `#node:<id>`. The renderer turns those links into clickable
 * `NodeChip`s. Tokens already inside a link are left untouched.
 */
export function remarkNodeRefs() {
  return (tree: Root) => {
    visit(tree, "text", (node: Text, index, parent) => {
      if (!parent || typeof index !== "number" || parent.type === "link") return;

      NODE_REF_RE.lastIndex = 0;
      if (!NODE_REF_RE.test(node.value)) return;

      const value = node.value;
      const replacement: Array<Text | Link> = [];
      let lastIndex = 0;
      let match: RegExpExecArray | null;
      NODE_REF_RE.lastIndex = 0;
      while ((match = NODE_REF_RE.exec(value)) !== null) {
        const [full, id] = match;
        const start = match.index;
        if (start > lastIndex) {
          replacement.push({ type: "text", value: value.slice(lastIndex, start) });
        }
        replacement.push({
          type: "link",
          url: `${NODE_REF_URL_PREFIX}${id}`,
          children: [{ type: "text", value: full }],
        });
        lastIndex = start + full.length;
      }
      if (lastIndex < value.length) {
        replacement.push({ type: "text", value: value.slice(lastIndex) });
      }

      parent.children.splice(index, 1, ...replacement);
      return [SKIP, index + replacement.length];
    });
  };
}
