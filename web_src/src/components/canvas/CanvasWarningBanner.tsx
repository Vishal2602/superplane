import { useMemo, useState } from "react";
import { AlertCircle, AlertTriangle, ChevronDown, ChevronUp, Info, X } from "lucide-react";

import {
  useCanvasWarningsStore,
  type CanvasWarning,
  type CanvasWarningSeverity,
} from "@/stores/canvasWarningsStore";

import "./canvas-warning-banner.css";

const SEVERITY_ORDER: Record<CanvasWarningSeverity, number> = {
  error: 3,
  warning: 2,
  info: 1,
};

const SEVERITY_LABEL: Record<CanvasWarningSeverity, string> = {
  error: "Error",
  warning: "Warning",
  info: "Information",
};

const SEVERITY_ICON: Record<CanvasWarningSeverity, typeof AlertCircle> = {
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

function highestSeverity(warnings: CanvasWarning[]): CanvasWarningSeverity {
  return warnings.reduce<CanvasWarningSeverity>(
    (current, warning) => (SEVERITY_ORDER[warning.severity] > SEVERITY_ORDER[current] ? warning.severity : current),
    "info",
  );
}

function SeverityIcon({ severity, className }: { severity: CanvasWarningSeverity; className?: string }) {
  const Icon = SEVERITY_ICON[severity];
  return <Icon aria-label={SEVERITY_LABEL[severity]} role="img" className={className} />;
}

export interface CanvasWarningBannerProps {
  nodeId: string;
}

/**
 * Renders a single, consolidated, dismissible warning banner for a canvas node.
 *
 * All active warnings for the node collapse into one `.canvas-warning-banner`
 * element (AC-1). The banner takes the styling of its highest-severity warning
 * (AC-2) and updates reactively as warnings resolve or are dismissed (AC-3).
 */
export function CanvasWarningBanner({ nodeId }: CanvasWarningBannerProps) {
  const [expanded, setExpanded] = useState(false);
  // Select the stable `warnings` reference and derive the per-node, active
  // subset with `useMemo` so the selector never returns a fresh array (which
  // would trigger an infinite render loop under React's external-store sync).
  const allWarnings = useCanvasWarningsStore((state) => state.warnings);
  const dismissWarning = useCanvasWarningsStore((state) => state.dismissWarning);
  const warnings = useMemo(
    () => allWarnings.filter((warning) => !warning.resolved && warning.nodeId === nodeId),
    [allWarnings, nodeId],
  );

  if (warnings.length === 0) {
    return null;
  }

  const severity = highestSeverity(warnings);
  const count = warnings.length;
  const canExpand = count > 1;

  return (
    <div
      className={`canvas-warning-banner canvas-warning--${severity} flex flex-col gap-1 px-3 py-2 text-sm`}
      data-node-id={nodeId}
      data-severity={severity}
      role="alert"
    >
      <div className="flex items-center gap-2">
        <SeverityIcon severity={severity} className="canvas-warning-banner__icon shrink-0 size-4" />
        <span className="flex-1 truncate font-medium">{warnings[0].message}</span>
        {count > 1 && (
          <span
            className="canvas-warning-banner__badge inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold"
            data-testid="canvas-warning-count"
            aria-label={`${count} warnings`}
          >
            {count}
          </span>
        )}
        {canExpand && (
          <button
            type="button"
            className="shrink-0 rounded p-0.5 hover:bg-black/5"
            aria-label={expanded ? "Collapse warnings" : "Expand warnings"}
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </button>
        )}
        <button
          type="button"
          className="shrink-0 rounded p-0.5 hover:bg-black/5"
          aria-label="Dismiss warning"
          onClick={() => warnings.forEach((warning) => dismissWarning(warning.id))}
        >
          <X className="size-4" />
        </button>
      </div>

      {canExpand && expanded && (
        <ul className="m-0 flex list-none flex-col gap-1 pl-6">
          {warnings.map((warning) => (
            <li key={warning.id} className="flex items-center gap-2" data-warning-id={warning.id}>
              <SeverityIcon severity={warning.severity} className="canvas-warning-banner__icon shrink-0 size-3.5" />
              <span className="flex-1">{warning.message}</span>
              <button
                type="button"
                className="shrink-0 rounded p-0.5 hover:bg-black/5"
                aria-label="Dismiss warning"
                onClick={() => dismissWarning(warning.id)}
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default CanvasWarningBanner;
