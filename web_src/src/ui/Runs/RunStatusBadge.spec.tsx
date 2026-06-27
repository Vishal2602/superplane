import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RunStatusBadge } from "./RunStatusBadge";
import { RUN_STATUS_META, type RunStatusKey } from "./runPresentation";

const STATUSES = Object.keys(RUN_STATUS_META) as RunStatusKey[];

describe("RunStatusBadge", () => {
  it.each(STATUSES)("renders a token-based, sentence-case badge for %s", (status) => {
    const { getByTestId } = render(<RunStatusBadge status={status} />);
    const badge = getByTestId("run-status-badge");

    // Label is sentence-case (first char upper, rest lower) and never a raw enum.
    const label = RUN_STATUS_META[status].label;
    expect(badge).toHaveTextContent(label);
    expect(label).toBe(label.charAt(0).toUpperCase() + label.slice(1).toLowerCase());
    expect(label).not.toMatch(/[_A-Z]{2,}/);

    // Colors come from design-token utility classes, never raw hex values.
    expect(badge.className).not.toMatch(/#[0-9a-fA-F]{3,8}/);
    expect(badge.getAttribute("style") ?? "").not.toMatch(/#[0-9a-fA-F]{3,8}/);

    expect(badge).toMatchSnapshot();
  });
});
