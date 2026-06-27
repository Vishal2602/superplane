import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CanvasesCanvasRun, SuperplaneComponentsNode } from "@/api-client";
import { RunDetailPanel } from "./RunDetailPanel";

vi.mock("@/hooks/useCanvasData", () => ({
  useEventExecutions: () => ({ data: { executions: [] }, isLoading: false }),
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const workflowNodes: SuperplaneComponentsNode[] = [];

function makeRun(overrides: Partial<CanvasesCanvasRun> = {}): CanvasesCanvasRun {
  return {
    id: "run-1234567890",
    canvasId: "canvas-1",
    state: "STATE_STARTED",
    createdAt: "2026-05-01T12:00:00Z",
    // No nodeId -> no trigger step -> empty execution chain.
    rootEvent: { id: "event-1", customName: "Deploy main", createdAt: "2026-05-01T12:00:00Z" },
    executions: [],
    ...overrides,
  };
}

function renderPanel(run: CanvasesCanvasRun, onBack = () => {}) {
  return render(
    <RunDetailPanel
      canvasId="canvas-1"
      run={run}
      workflowNodes={workflowNodes}
      componentIconMap={{}}
      selectedNodeId={null}
      onSelectNode={() => {}}
      onBack={onBack}
    />,
  );
}

describe("RunDetailPanel paper cuts", () => {
  const writeText = vi.fn().mockResolvedValue(undefined);

  beforeEach(() => {
    writeText.mockClear();
    Object.assign(navigator, { clipboard: { writeText } });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows a relative timestamp with the absolute ISO value in a tooltip", () => {
    renderPanel(makeRun());

    const timestamp = screen.getByTestId("run-detail-timestamp");
    expect(timestamp.textContent).toMatch(/ago/);
    expect(timestamp).toHaveAttribute("title", "2026-05-01T12:00:00Z");
    expect(timestamp).toHaveAttribute("aria-label", "2026-05-01T12:00:00Z");
  });

  it("copies the run ID to the clipboard and shows a transient confirmation", async () => {
    vi.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderPanel(makeRun());

    await user.click(screen.getByTestId("run-detail-copy-id"));

    expect(writeText).toHaveBeenCalledWith("run-1234567890");
    expect(await screen.findByTestId("run-detail-copied")).toHaveTextContent("Copied!");

    vi.advanceTimersByTime(1500);
    await waitFor(() => expect(screen.queryByTestId("run-detail-copied")).not.toBeInTheDocument());
  });

  it("renders an empty state when the run has no steps", () => {
    renderPanel(makeRun());

    expect(screen.getByTestId("run-detail-empty")).toBeInTheDocument();
    expect(screen.getByText("No steps recorded for this run")).toBeInTheDocument();
  });

  it("closes on Escape and restores focus to the triggering element", async () => {
    const user = userEvent.setup();

    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)} data-testid="open-trigger">
            Open run
          </button>
          {open ? renderInline(() => setOpen(false)) : null}
        </>
      );
    }

    function renderInline(onBack: () => void) {
      return (
        <RunDetailPanel
          canvasId="canvas-1"
          run={makeRun()}
          workflowNodes={workflowNodes}
          componentIconMap={{}}
          selectedNodeId={null}
          onSelectNode={() => {}}
          onBack={onBack}
        />
      );
    }

    render(<Harness />);

    const trigger = screen.getByTestId("open-trigger");
    await user.click(trigger);
    expect(screen.getByTestId("run-detail-panel")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() => expect(screen.queryByTestId("run-detail-panel")).not.toBeInTheDocument());
    expect(document.activeElement).toBe(trigger);
  });
});
