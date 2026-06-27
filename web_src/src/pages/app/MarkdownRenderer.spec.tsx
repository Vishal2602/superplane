import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

// Mermaid relies on browser layout APIs not present in jsdom, so stub its
// async render to return a minimal SVG. This keeps AC-1 focused on the
// renderer wiring (fenced block -> SVG, raw fence removed) rather than on
// mermaid's internal layout engine.
vi.mock("mermaid", () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn(async () => ({ svg: "<svg><path d='M0 0L1 1'/></svg>" })),
  },
}));

import { MarkdownContent } from "./Markdown";
import { useCanvasNavigationStore } from "@/stores/canvasNavigationStore";

describe("MarkdownContent mermaid + node chips", () => {
  beforeEach(() => {
    useCanvasNavigationStore.getState().clearSelection();
  });

  it("AC-1: renders a mermaid fenced block as an SVG with a path", async () => {
    const { container } = render(<MarkdownContent content={"```mermaid\ngraph TD; A-->B\n```"} />);

    await waitFor(() => {
      expect(container.querySelector("svg path")).not.toBeNull();
    });
    expect(container.textContent).not.toContain("```mermaid");
  });

  it("AC-2: renders @node tokens as chip spans", () => {
    const { container } = render(<MarkdownContent content={"ping @abc-123 now"} />);

    const chip = container.querySelector('span[data-node-id="abc-123"]');
    expect(chip).not.toBeNull();
    // The bare token should not survive as plain text outside the chip.
    expect(screen.queryByText("ping @abc-123 now")).toBeNull();
  });
});
