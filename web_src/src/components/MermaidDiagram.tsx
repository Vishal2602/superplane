import { useEffect, useId, useRef, useState } from "react";
import mermaid from "mermaid";

let initialized = false;

function ensureInitialized() {
  if (initialized) return;
  initialized = true;
  mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "default" });
}

/**
 * Render a mermaid diagram source string as an inline SVG. Used by the markdown
 * renderer in place of ```` ```mermaid ```` fenced code blocks. On a render
 * error (e.g. invalid diagram syntax) the raw source is shown as a code block
 * so authors still see their content.
 */
export function MermaidDiagram({ code }: { code: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reactId = useId();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const source = code.trim();
    if (!source) {
      setError(null);
      return;
    }

    ensureInitialized();
    // mermaid requires a DOM-id-safe render id (no colons from useId()).
    const renderId = `mermaid-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
    mermaid
      .render(renderId, source)
      .then(({ svg }) => {
        if (cancelled) return;
        if (containerRef.current) containerRef.current.innerHTML = svg;
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : String(err));
      });

    return () => {
      cancelled = true;
    };
  }, [code, reactId]);

  if (error) {
    return (
      <pre className="my-2 overflow-auto rounded bg-slate-100 p-2">
        <code>{code}</code>
      </pre>
    );
  }

  return (
    <div
      ref={containerRef}
      data-testid="mermaid-diagram"
      aria-label="Mermaid diagram"
      className="my-2 flex justify-center [&_svg]:max-w-full"
    />
  );
}
