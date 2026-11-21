// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { useState, type ReactElement } from "react";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import postcss, { type AtRule } from "postcss";
import tailwindcss from "tailwindcss";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

const require = createRequire(import.meta.url);
const tailwindConfig = require("../../tailwind.config.ts");
const globalStyles = postcss.parse(readFileSync(resolve(process.cwd(), "app/globals.css"), "utf8"));

function renderedClassNames(ui: ReactElement, role: "dialog" | "alertdialog") {
  const { unmount } = render(ui);
  const classNames = {
    overlay: document.querySelector("[data-modal-overlay]")!.className,
    content: screen.getByRole(role).className,
  };
  unmount();
  return classNames;
}

/**
 * The animations a class list can run in `state`, compiled with the app's
 * config. Rules without a state condition count too.
 */
async function animationsFor(className: string, state: "open" | "closed") {
  const otherState = state === "open" ? "closed" : "open";
  const { root } = await postcss([
    tailwindcss({ ...tailwindConfig, content: [{ raw: className }] }),
  ]).process("@tailwind utilities;", { from: undefined });

  const keyframes = new Map<string, string[]>();
  root.walkAtRules("keyframes", (rule) => {
    const properties = new Set<string>();
    rule.walkDecls((declaration) => properties.add(declaration.prop));
    keyframes.set(rule.params, [...properties].sort());
  });

  const animations: { duration?: string; properties?: string[] }[] = [];
  root.walkRules((rule) => {
    if (rule.selector.includes(`[data-state="${otherState}"]`)) return;
    let name: string | undefined;
    let duration: string | undefined;
    rule.walkDecls((declaration) => {
      if (declaration.prop === "animation") {
        [name, duration] = declaration.value.split(/\s+/);
      }
      if (declaration.prop === "animation-name") name = declaration.value;
      if (declaration.prop === "animation-duration") duration = declaration.value;
    });
    if (name) animations.push({ duration, properties: keyframes.get(name) });
  });
  return animations;
}

const openDialog = (
  <Dialog open>
    <DialogContent>
      <DialogTitle>Title</DialogTitle>
      <DialogDescription>Description</DialogDescription>
    </DialogContent>
  </Dialog>
);

const openAlertDialog = (
  <AlertDialog open>
    <AlertDialogContent>
      <AlertDialogTitle>Title</AlertDialogTitle>
      <AlertDialogDescription>Description</AlertDialogDescription>
    </AlertDialogContent>
  </AlertDialog>
);

function ReducedMotionDialogHarness() {
  const [open, setOpen] = useState(true);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogTitle>Title</DialogTitle>
        <DialogDescription>Description</DialogDescription>
        <button type="button" onClick={() => setOpen(false)}>Close dialog</button>
      </DialogContent>
    </Dialog>
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("dialog motion", () => {
  it.each([
    ["Dialog", "dialog", openDialog],
    ["AlertDialog", "alertdialog", openAlertDialog],
  ] as const)("%s opens and closes with a 150ms fade that never moves it", async (_, role, ui) => {
    // docs/DESIGN.md: dialogs use a 150ms fade. Animating only opacity is also
    // what keeps them centered; a keyframe that writes `transform` replaces the
    // centering translate and slides the dialog in from off-center.
    const classNames = renderedClassNames(ui, role);
    for (const className of [classNames.overlay, classNames.content]) {
      for (const state of ["open", "closed"] as const) {
        expect(await animationsFor(className, state)).toEqual([
          { duration: "150ms", properties: ["opacity"] },
        ]);
      }
    }
  });

  it("keeps dialog close actions working when reduced motion is requested", async () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn((query: string) => ({
        matches: query === "(prefers-reduced-motion: reduce)",
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );

    const { root } = await postcss([
      tailwindcss({ ...tailwindConfig, content: [{ raw: "data-[state=closed]:animate-dialog-fade-out" }] }),
    ]).process("@tailwind utilities;", { from: undefined });
    const reducedMotionRules: AtRule[] = [];
    globalStyles.walkAtRules("media", (rule) => {
      if (/prefers-reduced-motion:\s*reduce/.test(rule.params)) reducedMotionRules.push(rule);
    });
    const hasDurationOverride = reducedMotionRules.some((rule) => {
      let applies = false;
      rule.walkRules((nested) => {
        if (nested.selectors.some((selector) => ["*", "*::before", "*::after"].includes(selector.trim()))) {
          applies = nested.nodes?.some((node) => node.type === "decl" && node.prop === "animation-duration" && /0\.01ms/.test(node.value)) ?? false;
        }
      });
      return applies;
    });
    expect(hasDurationOverride).toBe(true);
    expect(root.toString()).toContain("animation: dialog-fade-out 150ms ease");

    render(<ReducedMotionDialogHarness />);
    fireEvent.click(screen.getByRole("button", { name: "Close dialog" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
