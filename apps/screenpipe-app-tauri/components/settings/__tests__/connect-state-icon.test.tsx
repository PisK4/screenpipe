// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ConnectStateIcon } from "../connect-state-icon";

afterEach(cleanup);

describe("ConnectStateIcon", () => {
  it.each([
    ["idle", "idle"],
    ["busy", "busy"],
    ["error", "error"],
  ] as const)("shows exactly one icon in the fixed slot for %s", (phase, active) => {
    const { container } = render(<ConnectStateIcon phase={phase} />);

    expect(screen.getByTestId("connect-state-icon")).toHaveAttribute(
      "data-state",
      phase,
    );
    const visible = Array.from(
      container.querySelectorAll("[data-icon]"),
    ).filter((icon) => icon.classList.contains("opacity-100"));
    expect(visible).toHaveLength(1);
    expect(visible[0]).toHaveAttribute("data-icon", active);
  });
});
