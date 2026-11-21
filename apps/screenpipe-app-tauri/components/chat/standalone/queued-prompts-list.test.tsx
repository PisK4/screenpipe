// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { QueuedPromptsList } from "./queued-prompts-list";

describe("QueuedPromptsList", () => {
  it("exposes queued prompts as a named list with steer and remove actions", () => {
    const onSteerQueuedPrompt = vi.fn();
    const onCancelQueuedPrompt = vi.fn();
    const prompt = { id: "queued-1", preview: "Review the latest notes", queuedAtMs: 1 };

    render(
      <QueuedPromptsList
        queuedPrompts={[prompt]}
        queuedActionPromptId={null}
        queuedScrollRef={React.createRef<HTMLDivElement>()}
        isMac={false}
        onSteerQueuedPrompt={onSteerQueuedPrompt}
        onCancelQueuedPrompt={onCancelQueuedPrompt}
      />,
    );

    const list = screen.getByRole("list", { name: "Queued messages" });
    expect(list).toBeInTheDocument();
    expect(screen.getByRole("listitem")).toHaveTextContent("Review the latest notes");

    fireEvent.click(screen.getByRole("button", { name: "Steer queued message 1" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove queued message 1" }));
    expect(onSteerQueuedPrompt).toHaveBeenCalledWith(prompt);
    expect(onCancelQueuedPrompt).toHaveBeenCalledWith(prompt);
  });
});
