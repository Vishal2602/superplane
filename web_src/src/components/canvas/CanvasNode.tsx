import { cn } from "@/lib/utils";
import { type DiffMap, type DiffStatus } from "@/utils/canvasDiff";

import "./canvas-diff.css";

export type CanvasNodeField = {
  key: string;
  label: string;
  value: unknown;
};

export interface CanvasNodeProps {
  /** Fields rendered for the node, in display order. */
  fields: CanvasNodeField[];
  /**
   * Per-field diff result versus the active version. Only applied while
   * `isDiffActive` is true (i.e. a non-active version is selected).
   */
  diffMap?: DiffMap;
  /** Whether version-diff highlighting is currently active. */
  isDiffActive?: boolean;
}

function diffClassName(status: DiffStatus | undefined): string | undefined {
  if (status === "added") {
    return "diff-added";
  }
  if (status === "removed") {
    return "diff-removed";
  }
  return undefined;
}

function formatFieldValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }
  if (typeof value === "string") {
    return value;
  }
  return JSON.stringify(value);
}

/**
 * Renders the fields of a canvas node. When `isDiffActive` is set, each field
 * receives a green (`diff-added`) or red (`diff-removed`) accent according to
 * `diffMap`; otherwise no highlight classes are applied.
 */
export function CanvasNode({ fields, diffMap, isDiffActive = false }: CanvasNodeProps) {
  return (
    <div data-testid="canvas-node" className="canvas-node">
      {fields.map((field) => {
        const status = isDiffActive ? diffMap?.[field.key] : undefined;
        return (
          <div
            key={field.key}
            data-testid={`canvas-node-field-${field.key}`}
            className={cn("canvas-node-field", diffClassName(status))}
          >
            <span className="canvas-node-field-label">{field.label}</span>
            <span className="canvas-node-field-value">{formatFieldValue(field.value)}</span>
          </div>
        );
      })}
    </div>
  );
}
