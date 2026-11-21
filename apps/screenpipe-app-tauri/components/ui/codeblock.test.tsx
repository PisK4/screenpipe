// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("react-syntax-highlighter", async () => {
  const { createElement } = await import("react");
  return {
    PrismAsyncLight: ({ children }: { children?: ReactNode }) =>
      createElement("div", null, children),
  };
});

vi.mock("@/lib/hooks/use-copy-to-clipboard", () => ({
  useCopyToClipboard: () => ({ isCopied: false, copyToClipboard: vi.fn() }),
}));
import { CodeBlock } from "./codeblock";

describe("CodeBlock actions", () => {
  it("uses named Lucide actions with decorative icons and visible focus", () => {
    render(<CodeBlock language="typescript" value="const value = 1;" />);

    for (const name of ["Download", "Copy code"]) {
      const action = screen.getByRole("button", { name });
      expect(action).toHaveClass(
        "h-10",
        "w-10",
        "focus-visible:ring-1",
        "focus-visible:ring-ring",
      );
      expect(action.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
      expect(action.querySelector("svg")).toHaveAttribute("width", "16");
    }

    expect(document.querySelector("svg.lucide-download")).toBeInTheDocument();
    expect(document.querySelector("svg.lucide-copy")).toBeInTheDocument();
  });
});
