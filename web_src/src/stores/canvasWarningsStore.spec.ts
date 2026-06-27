import { beforeEach, describe, expect, it } from "vitest";

import { useCanvasWarningsStore, type CanvasWarning } from "./canvasWarningsStore";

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

describe("canvasWarningsStore", () => {
  beforeEach(() => {
    useCanvasWarningsStore.getState().clear();
  });

  it("consolidates multiple active warnings for a node (AC-1)", () => {
    const store = useCanvasWarningsStore.getState();
    store.setWarnings([
      warning({ id: "w1", nodeId: "node-1" }),
      warning({ id: "w2", nodeId: "node-1", severity: "error" }),
      warning({ id: "w3", nodeId: "node-2" }),
    ]);

    expect(useCanvasWarningsStore.getState().getActiveWarnings("node-1")).toHaveLength(2);
    expect(useCanvasWarningsStore.getState().getActiveWarnings("node-2")).toHaveLength(1);
  });

  it("removes a resolved warning from the active set within the same tick (AC-3)", () => {
    const store = useCanvasWarningsStore.getState();
    store.setWarnings([warning({ id: "w1" }), warning({ id: "w2" })]);

    store.resolveWarning("w1");

    const active = useCanvasWarningsStore.getState().getActiveWarnings();
    expect(active.map((w) => w.id)).toEqual(["w2"]);
    // The resolved record is retained but flagged, not silently dropped.
    const all = useCanvasWarningsStore.getState().warnings;
    expect(all.find((w) => w.id === "w1")?.resolved).toBe(true);
  });

  it("dismissAllNonErrors clears warnings/info but keeps errors", () => {
    const store = useCanvasWarningsStore.getState();
    store.setWarnings([
      warning({ id: "w1", severity: "info" }),
      warning({ id: "w2", severity: "warning" }),
      warning({ id: "w3", severity: "error" }),
    ]);

    store.dismissAllNonErrors();

    const remaining = useCanvasWarningsStore.getState().warnings;
    expect(remaining.map((w) => w.id)).toEqual(["w3"]);
  });

  it("dismissWarning removes a single warning", () => {
    const store = useCanvasWarningsStore.getState();
    store.setWarnings([warning({ id: "w1" }), warning({ id: "w2" })]);

    store.dismissWarning("w1");

    expect(useCanvasWarningsStore.getState().warnings.map((w) => w.id)).toEqual(["w2"]);
  });

  it("upsertWarning replaces an existing warning by id and defaults resolved to false", () => {
    const store = useCanvasWarningsStore.getState();
    store.upsertWarning({ id: "w1", nodeId: "node-1", severity: "info", message: "first" });
    store.upsertWarning({ id: "w1", nodeId: "node-1", severity: "error", message: "updated" });

    const warnings = useCanvasWarningsStore.getState().warnings;
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatchObject({ id: "w1", severity: "error", message: "updated", resolved: false });
  });
});
