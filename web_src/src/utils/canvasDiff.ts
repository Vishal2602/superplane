/**
 * Pure, dependency-free helpers for comparing two saved versions of a canvas
 * node at the field level. Used by the version-history panel to highlight what
 * differs from the currently active version (see issue #5366).
 */

export type DiffStatus = "added" | "removed" | "unchanged";

/** Maps a node field key to its diff status versus the baseline version. */
export type DiffMap = Record<string, DiffStatus>;

/**
 * A single saved version of a canvas node, reduced to the comparable fields
 * the version panel highlights (name, ref, configuration values, …). A field
 * may be absent (or `undefined`) when it did not exist in that version.
 */
export type CanvasNodeVersion = {
  fields: Record<string, unknown>;
};

function valuesEqual(a: unknown, b: unknown): boolean {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}

function hasField(fields: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(fields, key) && fields[key] !== undefined;
}

/**
 * Computes a per-field diff describing how version `b` differs from the
 * baseline version `a` (typically the currently active version).
 *
 * - `added`: the field exists in `b` but not in `a` (new content → green).
 * - `removed`: the field is missing from `b`, or its value changed relative to
 *   `a` (removed/changed content → red).
 * - `unchanged`: the field is present in both with an identical value.
 *
 * Absent and `undefined` fields are treated as not present, so a field that is
 * `undefined` in both versions is omitted from the result entirely.
 */
export function diffVersionFields(a: CanvasNodeVersion, b: CanvasNodeVersion): DiffMap {
  const aFields = a?.fields ?? {};
  const bFields = b?.fields ?? {};
  const keys = new Set([...Object.keys(aFields), ...Object.keys(bFields)]);

  const result: DiffMap = {};
  for (const key of keys) {
    const inA = hasField(aFields, key);
    const inB = hasField(bFields, key);

    if (!inA && !inB) {
      continue;
    }

    if (inB && !inA) {
      result[key] = "added";
    } else if (inA && !inB) {
      result[key] = "removed";
    } else if (valuesEqual(aFields[key], bFields[key])) {
      result[key] = "unchanged";
    } else {
      result[key] = "removed";
    }
  }

  return result;
}
