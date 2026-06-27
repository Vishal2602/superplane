import { BellOff } from "lucide-react";

import { useCanvasWarningsStore } from "@/stores/canvasWarningsStore";

/**
 * "Dismiss all warnings" affordance for the canvas toolbar. It is only rendered
 * while there is at least one active (unresolved) warning, and clears every
 * non-error-level warning for the session (AC-3, AC-4 — errors are sticky).
 */
export function CanvasWarningsToolbarButton({ className }: { className?: string }) {
  const hasActiveWarnings = useCanvasWarningsStore((state) =>
    state.warnings.some((warning) => !warning.resolved),
  );
  const hasDismissibleWarnings = useCanvasWarningsStore((state) =>
    state.warnings.some((warning) => !warning.resolved && warning.severity !== "error"),
  );
  const dismissAllNonErrors = useCanvasWarningsStore((state) => state.dismissAllNonErrors);

  if (!hasActiveWarnings) {
    return null;
  }

  return (
    <button
      type="button"
      className={`canvas-toolbar__dismiss-warnings inline-flex items-center gap-1.5 rounded px-2 py-1 text-sm hover:bg-black/5 disabled:opacity-50 ${className ?? ""}`}
      aria-label="Dismiss all warnings"
      disabled={!hasDismissibleWarnings}
      onClick={() => dismissAllNonErrors()}
    >
      <BellOff className="size-4" />
      <span>Dismiss all warnings</span>
    </button>
  );
}

export default CanvasWarningsToolbarButton;
