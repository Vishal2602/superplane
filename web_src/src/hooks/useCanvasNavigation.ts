import { useCanvasNavigationStore } from "@/stores/canvasNavigationStore";

/**
 * Access canvas navigation actions/state from any component. Exposes
 * `navigateToNode(nodeId)` (consumed by `@node` reference chips) and the
 * currently `selectedNodeId` so callers can reflect the active selection.
 */
export function useCanvasNavigation() {
  const navigateToNode = useCanvasNavigationStore((state) => state.navigateToNode);
  const selectedNodeId = useCanvasNavigationStore((state) => state.selectedNodeId);
  return { navigateToNode, selectedNodeId };
}
