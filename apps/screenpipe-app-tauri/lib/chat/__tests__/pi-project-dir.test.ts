// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { expect, it, vi } from "vitest";

vi.mock("@tauri-apps/api/path", () => ({
  join: async (...parts: string[]) => parts.join("/"),
}));

vi.mock("@/lib/utils/tauri", () => ({
  commands: {
    getScreenpipeBaseDir: async () => ({ status: "ok", data: "C:/isolated-test" }),
    getActiveDataDir: async () => ({ status: "ok", data: "E:/Screenpipe recording" }),
  },
}));

import { piProjectDirForSession } from "../pi-project-dir";

it("keeps ordinary Chat in the App's settings root", async () => {
  expect(await piProjectDirForSession("ordinary-chat")).toBe("C:/isolated-test/pi-chat");
});

it("continues scheduled Pipe chats beside recordings when account settings use another drive", async () => {
  expect(await piProjectDirForSession("pipe:daily-brief:continuous")).toBe(
    "E:/Screenpipe recording/pipes/daily-brief",
  );
});
