import { useState } from "react";

import { cn } from "@/lib/utils";
import { type CanvasNodeVersion, diffVersionFields } from "@/utils/canvasDiff";

import { CanvasNode, type CanvasNodeField } from "./CanvasNode";

export type CanvasNodeVersionEntry = {
  id: string;
  label: string;
  version: CanvasNodeVersion;
};

export interface CanvasVersionPanelProps {
  /** Ordered list of saved versions (most recent first). */
  versions: CanvasNodeVersionEntry[];
  /** Id of the currently active version. */
  activeVersionId: string;
  /** Whether the version-history panel is open. */
  isOpen: boolean;
  /** Called when the user closes the version panel. */
  onClose: () => void;
}

function toFields(version: CanvasNodeVersion): CanvasNodeField[] {
  return Object.entries(version.fields).map(([key, value]) => ({
    key,
    label: key,
    value,
  }));
}

/**
 * Version-history panel for a canvas node. Selecting a non-active version
 * highlights every field that differs from the active version; selecting the
 * active version again (or closing the panel) clears all highlighting.
 */
export function CanvasVersionPanel({ versions, activeVersionId, isOpen, onClose }: CanvasVersionPanelProps) {
  const [selectedId, setSelectedId] = useState(activeVersionId);

  const activeEntry = versions.find((entry) => entry.id === activeVersionId);
  // While the panel is closed we always present the active version, so no diff
  // classes can leak after close.
  const effectiveSelectedId = isOpen ? selectedId : activeVersionId;
  const selectedEntry = versions.find((entry) => entry.id === effectiveSelectedId) ?? activeEntry;

  const isDiffActive = isOpen && effectiveSelectedId !== activeVersionId && !!activeEntry && !!selectedEntry;
  const diffMap =
    isDiffActive && activeEntry && selectedEntry
      ? diffVersionFields(activeEntry.version, selectedEntry.version)
      : undefined;

  const displayedEntry = selectedEntry ?? activeEntry;

  const handleSelect = (id: string) => {
    setSelectedId(id);
  };

  const handleClose = () => {
    setSelectedId(activeVersionId);
    onClose();
  };

  return (
    <div data-testid="canvas-version-panel">
      {displayedEntry ? (
        <CanvasNode fields={toFields(displayedEntry.version)} diffMap={diffMap} isDiffActive={isDiffActive} />
      ) : null}

      {isOpen ? (
        <div data-testid="canvas-version-history" role="listbox" aria-label="Version history">
          {versions.map((entry) => (
            <button
              key={entry.id}
              type="button"
              role="option"
              aria-selected={entry.id === effectiveSelectedId}
              className={cn("canvas-version-item", entry.id === effectiveSelectedId && "is-selected")}
              onClick={() => handleSelect(entry.id)}
            >
              {entry.label}
              {entry.id === activeVersionId ? " (active)" : ""}
            </button>
          ))}
          <button type="button" data-testid="canvas-version-close" onClick={handleClose}>
            Close
          </button>
        </div>
      ) : null}
    </div>
  );
}
