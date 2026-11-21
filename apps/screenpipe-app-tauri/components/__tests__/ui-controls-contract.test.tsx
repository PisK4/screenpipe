// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import UiControlsPreview from "@/app/dev/ui-controls/page";

beforeAll(() => {
  Element.prototype.scrollIntoView ||= () => {};
});

let originalDark = false;

describe("development UI controls preview", () => {
  beforeEach(() => {
    originalDark = document.documentElement.classList.contains("dark");
  });

  afterEach(() => {
    document.documentElement.classList.toggle("dark", originalDark);
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("is only rendered in the browser mock", () => {
    vi.stubEnv("NEXT_PUBLIC_SCREENPIPE_WEB_DEV", "mock");
    const { unmount } = render(<UiControlsPreview />);
    expect(screen.getByRole("main")).toHaveAttribute("data-ui-controls-gallery");
    unmount();

    vi.stubEnv("NEXT_PUBLIC_SCREENPIPE_WEB_DEV", "live");
    render(<UiControlsPreview />);
    expect(screen.queryByRole("main")).not.toBeInTheDocument();
    expect(document.documentElement.classList.contains("dark")).toBe(originalDark);
  });

  it("keeps disabled buttons inert and links input errors", () => {
    vi.stubEnv("NEXT_PUBLIC_SCREENPIPE_WEB_DEV", "mock");
    render(<UiControlsPreview />);

    expect(screen.getByRole("button", { name: "不可用" })).toBeDisabled();

    const invalidInput = screen.getByRole("textbox", { name: "无效值示例" });
    expect(invalidInput).toHaveAttribute("aria-invalid", "true");
    expect(invalidInput).toHaveAccessibleDescription("请填写名称后继续。");
  });

  it("supports select keyboard selection and switch state changes", async () => {
    vi.stubEnv("NEXT_PUBLIC_SCREENPIPE_WEB_DEV", "mock");
    render(<UiControlsPreview />);

    const select = screen.getByRole("combobox", { name: "运行状态" });
    select.focus();
    fireEvent.keyDown(select, { key: "ArrowDown" });
    const pausedOption = await screen.findByRole("option", { name: "已暂停" });
    fireEvent.click(pausedOption);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("paused"));

    const toggle = screen.getByRole("switch", { name: "合成开关状态" });
    expect(toggle).toHaveAttribute("aria-checked", "true");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  it("keeps tabs selectable and returns focus after Escape closes a dialog", async () => {
    vi.stubEnv("NEXT_PUBLIC_SCREENPIPE_WEB_DEV", "mock");
    render(<UiControlsPreview />);

    const summaryTab = screen.getByRole("tab", { name: "摘要" });
    act(() => {
      summaryTab.focus();
      fireEvent.keyDown(summaryTab, { key: "ArrowRight", code: "ArrowRight" });
    });
    await waitFor(() => expect(screen.getByRole("tab", { name: "详细信息" })).toHaveAttribute("aria-selected", "true"));
    expect(screen.getByText(/frame_count=120/)).toBeVisible();

    const trigger = screen.getByRole("button", { name: "打开对话框" });
    fireEvent.click(trigger);
    expect(await screen.findByRole("dialog", { name: "合成对话框" })).toBeVisible();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("switches the preview theme without persisting it", async () => {
    vi.stubEnv("NEXT_PUBLIC_SCREENPIPE_WEB_DEV", "mock");
    const initialDark = document.documentElement.classList.contains("dark");
    const writeStorage = vi.spyOn(Storage.prototype, "setItem");
    const fetchMock = vi.spyOn(globalThis, "fetch");
    const { unmount } = render(<UiControlsPreview />);

    fireEvent.click(screen.getByRole("button", { name: initialDark ? "切换到亮色主题" : "切换到暗色主题" }));
    expect(document.documentElement.classList.contains("dark")).toBe(!initialDark);
    await waitFor(() => {
      expect(screen.getByRole("button", { name: initialDark ? "切换到暗色主题" : "切换到亮色主题" })).toBeVisible();
    });
    expect(writeStorage).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
    unmount();
    expect(document.documentElement.classList.contains("dark")).toBe(originalDark);
  });
});
