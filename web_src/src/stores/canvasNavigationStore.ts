import { create } from "zustand";

/**
 * Lightweight store backing in-app navigation to a specific canvas node.
 *
 * `@node` reference chips rendered inside markdown (see `NodeChip`) call
 * `navigateToNode` on click. The canvas reads `selectedNodeId` to scroll the
 * referenced node into view and highlight it. Keeping this in a standalone
 * zustand store (rather than threading callbacks through every markdown
 * surface) lets chips trigger navigation from anywhere they are rendered.
 */
interface CanvasNavigationStore {
  /** Id of the node most recently requested via `navigateToNode`. */
  selectedNodeId: string | null;
  /** Select a node by id and best-effort scroll it into view. */
  navigateToNode: (nodeId: string) => void;
  /** Clear the current selection. */
  clearSelection: () => void;
}

export const useCanvasNavigationStore = create<CanvasNavigationStore>((set) => ({
  selectedNodeId: null,
  navigateToNode: (nodeId) => {
    set({ selectedNodeId: nodeId });

    // Best-effort: scroll the on-canvas node element into view when it exists.
    // React Flow tags each node element with `data-id`, so target that rather
    // than the chip's own `data-node-id` to avoid scrolling to the chip.
    if (typeof document !== "undefined") {
      const el = document.querySelector(`.react-flow__node[data-id="${CSS.escape(nodeId)}"]`);
      el?.scrollIntoView?.({ behavior: "smooth", block: "center" });
    }
  },
  clearSelection: () => set({ selectedNodeId: null }),
}));
