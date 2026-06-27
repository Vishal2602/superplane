import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { useCanvasWarningsStore, type CanvasWarning } from "@/stores/canvasWarningsStore";

import { CanvasWarningBanner } from "./CanvasWarningBanner";
import { CanvasWarningsToolbarButton } from "./CanvasWarningsToolbarButton";

function warning(overrides: Partial<CanvasWarning>): CanvasWarning {
  return {
    id: "warning-1",
    nodeId: "node-1",
    severity: "warning",
    message: "Something needs attention",
    resolved: false,
    ...overrides,
  };
}

describe("CanvasWarningBanner", () => {
  beforeEach(() => {
    useCanvasWarningsStore.getState().clear();
  });

  it("renders exactly one banner with a count badge for a node with multiple warnings (AC-1)", () => {
    useCanvasWarningsStore.getState().setWarnings([
      warning({ id: "w1", nodeId: "node-1", message: "Missing connection" }),
      warning({ id: "w2", nodeId: "node-1", message: "Unused output" }),
    ]);

    const { container } = render(<CanvasWarningBanner nodeId="node-1" />);

    expect(container.querySelectorAll('.canvas-warning-banner[data-node-id="node-1"]')).toHaveLength(1);
    expect(screen.getByTestId("canvas-warning-count")).toHaveTextContent("2");
  });

  it("applies the highest-severity styling class (AC-2)", () => {
    useCanvasWarningsStore.getState().setWarnings([
      warning({ id: "w1", nodeId: "node-1", severity: "info" }),
      warning({ id: "w2", nodeId: "node-1", severity: "error" }),
    ]);

    const { container } = render(<CanvasWarningBanner nodeId="node-1" />);
    const banner = container.querySelector(".canvas-warning-banner");

    expect(banner).toHaveClass("canvas-warning--error");
    expect(banner).not.toHaveClass("canvas-warning--info");
  });

  it.each([
    ["error", "canvas-warning--error", "Error"],
    ["warning", "canvas-warning--warning", "Warning"],
    ["info", "canvas-warning--info", "Information"],
  ] as const)("uses %s severity class and aria-label", (severity, className, label) => {
    useCanvasWarningsStore.getState().setWarnings([warning({ id: "w1", nodeId: "node-1", severity })]);

    const { container } = render(<CanvasWarningBanner nodeId="node-1" />);

    expect(container.querySelector(".canvas-warning-banner")).toHaveClass(className);
    expect(screen.getAllByLabelText(label).length).toBeGreaterThan(0);
  });

  it("expands inline to list every warning", async () => {
    const user = userEvent.setup();
    useCanvasWarningsStore.getState().setWarnings([
      warning({ id: "w1", nodeId: "node-1", message: "Missing connection" }),
      warning({ id: "w2", nodeId: "node-1", message: "Unused output" }),
    ]);

    render(<CanvasWarningBanner nodeId="node-1" />);
    await user.click(screen.getByLabelText("Expand warnings"));

    const list = screen.getByRole("list");
    expect(within(list).getByText("Unused output")).toBeInTheDocument();
  });

  it("hides the banner once warnings auto-resolve, without a reload (AC-3)", () => {
    useCanvasWarningsStore.getState().setWarnings([warning({ id: "w1", nodeId: "node-1" })]);

    const { container } = render(<CanvasWarningBanner nodeId="node-1" />);
    expect(container.querySelector(".canvas-warning-banner")).toBeInTheDocument();

    act(() => {
      useCanvasWarningsStore.getState().resolveWarning("w1");
    });

    expect(container.querySelector(".canvas-warning-banner")).not.toBeInTheDocument();
  });
});

describe("CanvasWarningsToolbarButton", () => {
  beforeEach(() => {
    useCanvasWarningsStore.getState().clear();
  });

  it("is hidden when there are no active warnings", () => {
    render(<CanvasWarningsToolbarButton />);
    expect(screen.queryByLabelText("Dismiss all warnings")).not.toBeInTheDocument();
  });

  it("appears while warnings are active and disappears after they resolve (AC-3/AC-4)", () => {
    useCanvasWarningsStore.getState().setWarnings([warning({ id: "w1", nodeId: "node-1" })]);

    render(<CanvasWarningsToolbarButton />);
    expect(screen.getByLabelText("Dismiss all warnings")).toBeInTheDocument();

    act(() => {
      useCanvasWarningsStore.getState().resolveWarning("w1");
    });

    expect(screen.queryByLabelText("Dismiss all warnings")).not.toBeInTheDocument();
  });

  it("clears non-error warnings on click (AC-4)", async () => {
    const user = userEvent.setup();
    useCanvasWarningsStore.getState().setWarnings([
      warning({ id: "w1", nodeId: "node-1", severity: "warning" }),
      warning({ id: "w2", nodeId: "node-1", severity: "error" }),
    ]);

    render(<CanvasWarningsToolbarButton />);
    await user.click(screen.getByLabelText("Dismiss all warnings"));

    expect(useCanvasWarningsStore.getState().warnings.map((w) => w.id)).toEqual(["w2"]);
  });
});
