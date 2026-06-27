import { describe, expect, it, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { NodeChip } from "./NodeChip";
import { useCanvasNavigationStore } from "@/stores/canvasNavigationStore";

describe("NodeChip", () => {
  beforeEach(() => {
    useCanvasNavigationStore.getState().clearSelection();
  });

  it("renders a chip span carrying the node id", () => {
    render(<NodeChip nodeId="abc-123" />);
    const chip = screen.getByText("@abc-123");
    expect(chip.tagName).toBe("SPAN");
    expect(chip).toHaveAttribute("data-node-id", "abc-123");
  });

  it("navigates to the node on click (AC-3)", async () => {
    const user = userEvent.setup();
    render(<NodeChip nodeId="abc-123" />);

    await user.click(screen.getByText("@abc-123"));

    expect(useCanvasNavigationStore.getState().selectedNodeId).toBe("abc-123");
  });
});
