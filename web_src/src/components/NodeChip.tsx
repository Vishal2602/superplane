import { useCanvasNavigation } from "@/hooks/useCanvasNavigation";
import { cn } from "@/lib/utils";

interface NodeChipProps {
  /** Id of the canvas node this chip references. */
  nodeId: string;
  className?: string;
}

/**
 * Inline, clickable chip rendered in place of an `@<nodeId>` reference inside
 * markdown. Clicking (or activating via keyboard) navigates to / highlights the
 * referenced node on the canvas via `useCanvasNavigation`.
 */
export function NodeChip({ nodeId, className }: NodeChipProps) {
  const { navigateToNode } = useCanvasNavigation();

  return (
    <span
      data-node-id={nodeId}
      role="button"
      tabIndex={0}
      title={`Go to node ${nodeId}`}
      onClick={() => navigateToNode(nodeId)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          navigateToNode(nodeId);
        }
      }}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 align-baseline " +
          "text-xs font-medium text-sky-700 no-underline transition-colors hover:bg-sky-200 " +
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
        className,
      )}
    >
      @{nodeId}
    </span>
  );
}
