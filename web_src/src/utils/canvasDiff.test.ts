import { describe, expect, it } from "vitest";
import { type CanvasNodeVersion, diffVersionFields } from "./canvasDiff";

const version = (fields: Record<string, unknown>): CanvasNodeVersion => ({ fields });

describe("diffVersionFields", () => {
  it("marks identical string fields as unchanged", () => {
    const a = version({ name: "Build", ref: "main" });
    const b = version({ name: "Build", ref: "main" });

    expect(diffVersionFields(a, b)).toEqual({ name: "unchanged", ref: "unchanged" });
  });

  it("marks changed string fields as removed (red)", () => {
    const a = version({ name: "Build" });
    const b = version({ name: "Deploy" });

    expect(diffVersionFields(a, b)).toEqual({ name: "removed" });
  });

  it("marks fields present only in the compared version as added (green)", () => {
    const a = version({ name: "Build" });
    const b = version({ name: "Build", description: "new" });

    expect(diffVersionFields(a, b)).toEqual({ name: "unchanged", description: "added" });
  });

  it("marks fields absent from the compared version as removed (red)", () => {
    const a = version({ name: "Build", description: "old" });
    const b = version({ name: "Build" });

    expect(diffVersionFields(a, b)).toEqual({ name: "unchanged", description: "removed" });
  });

  it("treats undefined values as absent fields", () => {
    const a = version({ name: "Build", description: undefined });
    const b = version({ name: "Build" });

    expect(diffVersionFields(a, b)).toEqual({ name: "unchanged" });
  });

  it("returns an empty map when both versions are empty", () => {
    expect(diffVersionFields(version({}), version({}))).toEqual({});
  });
});
