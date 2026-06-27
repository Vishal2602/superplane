import { create } from "zustand";

export type CanvasWarningSeverity = "error" | "warning" | "info";

export interface CanvasWarning {
  id: string;
  nodeId: string;
  severity: CanvasWarningSeverity;
  message: string;
  resolved: boolean;
}

interface CanvasWarningsStore {
  // State
  warnings: CanvasWarning[];

  // Actions
  setWarnings: (warnings: CanvasWarning[]) => void;
  upsertWarning: (warning: Omit<CanvasWarning, "resolved"> & { resolved?: boolean }) => void;
  dismissWarning: (id: string) => void;
  dismissAllNonErrors: () => void;
  resolveWarning: (id: string) => void;
  clear: () => void;

  // Selectors
  getActiveWarnings: (nodeId?: string) => CanvasWarning[];
}

/**
 * Active warnings are everything that has not been auto-resolved. A resolved
 * warning is filtered out of the UI on the next render (AC-3) without removing
 * the record outright, so callers can still inspect resolution state.
 */
function activeWarnings(warnings: CanvasWarning[], nodeId?: string): CanvasWarning[] {
  return warnings.filter((warning) => !warning.resolved && (nodeId === undefined || warning.nodeId === nodeId));
}

export const useCanvasWarningsStore = create<CanvasWarningsStore>((set, get) => ({
  warnings: [],

  setWarnings: (warnings) => {
    set({ warnings: warnings.map((warning) => ({ ...warning })) });
  },

  upsertWarning: (warning) => {
    set((state) => {
      const next: CanvasWarning = { resolved: false, ...warning };
      const existingIndex = state.warnings.findIndex((existing) => existing.id === next.id);
      if (existingIndex >= 0) {
        const warnings = state.warnings.slice();
        warnings[existingIndex] = next;
        return { warnings };
      }
      return { warnings: [...state.warnings, next] };
    });
  },

  dismissWarning: (id) => {
    set((state) => ({ warnings: state.warnings.filter((warning) => warning.id !== id) }));
  },

  dismissAllNonErrors: () => {
    set((state) => ({ warnings: state.warnings.filter((warning) => warning.severity === "error") }));
  },

  resolveWarning: (id) => {
    set((state) => {
      const existingIndex = state.warnings.findIndex((warning) => warning.id === id);
      if (existingIndex < 0 || state.warnings[existingIndex].resolved) {
        return state;
      }
      const warnings = state.warnings.slice();
      warnings[existingIndex] = { ...warnings[existingIndex], resolved: true };
      return { warnings };
    });
  },

  clear: () => {
    set({ warnings: [] });
  },

  getActiveWarnings: (nodeId) => activeWarnings(get().warnings, nodeId),
}));
