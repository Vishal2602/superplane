import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { CanvasVersionPanel, type CanvasNodeVersionEntry } from "./CanvasVersionPanel";

const versions: CanvasNodeVersionEntry[] = [
  { id: "v2", label: "Version 2", version: { fields: { name: "Deploy", ref: "main" } } },
  { id: "v1", label: "Version 1", version: { fields: { name: "Build" } } },
];

function Harness() {
  const [open, setOpen] = useState(true);
  return (
    <CanvasVersionPanel versions={versions} activeVersionId="v2" isOpen={open} onClose={() => setOpen(false)} />
  );
}

describe("CanvasVersionPanel diff lifecycle", () => {
  it("highlights changed fields only while a non-active version is selected", () => {
    const { container } = render(<Harness />);

    // Active version selected by default: no highlighting.
    expect(container.querySelectorAll(".diff-added, .diff-removed")).toHaveLength(0);

    // Selecting the older, non-active version applies diff classes.
    fireEvent.click(screen.getByRole("option", { name: /Version 1/ }));
    expect(container.querySelectorAll(".diff-added, .diff-removed").length).toBeGreaterThan(0);

    // Closing the panel clears every diff class from the node.
    fireEvent.click(screen.getByTestId("canvas-version-close"));
    expect(container.querySelectorAll(".diff-added")).toHaveLength(0);
    expect(container.querySelectorAll(".diff-removed")).toHaveLength(0);
  });
});
