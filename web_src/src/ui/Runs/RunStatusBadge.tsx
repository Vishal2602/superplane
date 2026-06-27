import { cn } from "@/lib/utils";
import { RUN_STATUS_META, type RunStatusKey } from "@/ui/Runs/runPresentation";

interface RunStatusBadgeProps {
  status: RunStatusKey;
  className?: string;
}

/**
 * Renders a run status badge using shared design tokens (no raw hex) and a
 * sentence-case label (e.g. "Running" rather than "STATE_STARTED").
 */
export function RunStatusBadge({ status, className }: RunStatusBadgeProps) {
  const meta = RUN_STATUS_META[status];

  return (
    <span
      data-testid="run-status-badge"
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset",
        meta.badgeClassName,
        className,
      )}
    >
      <span className={cn("inline-block h-1.5 w-1.5 rounded-full", meta.dotClassName)} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
