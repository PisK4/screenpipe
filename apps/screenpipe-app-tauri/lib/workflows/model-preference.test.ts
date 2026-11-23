// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { beforeEach, expect, it, vi } from "vitest";
const files = vi.hoisted(() => new Map<string, string>());
const fs = vi.hoisted(() => ({
  exists: vi.fn(async (path: string) => files.has(path)),
  readTextFile: vi.fn(async (path: string) => files.get(path)),
  writeTextFile: vi.fn(async (path: string, text: string) => { files.set(path, text); }),
  rename: vi.fn(async (from: string, to: string) => { files.set(to, files.get(from)!); files.delete(from); }),
  remove: vi.fn(async (path: string) => { files.delete(path); }),
}));
vi.mock("@tauri-apps/plugin-fs", () => fs);
vi.mock("@/lib/utils/tauri", () => ({ commands: { getScreenpipeBaseDir: async () => ({ status: "ok", data: "/test/base" }) } }));
import { workflowModelPreference } from "./model-choice";
beforeEach(() => { files.clear(); vi.clearAllMocks(); });
it("requires an explicit agent and refuses built-in or Private selections", async () => {
  expect(await workflowModelPreference.load()).toBeNull();
  await expect(workflowModelPreference.save("intelligent" as never)).rejects.toThrow("no longer available");
  await expect(workflowModelPreference.save("private")).rejects.toThrow("no longer available");
  expect(files.size).toBe(0);
  await workflowModelPreference.save("agent:Clinic model");
  expect([...files.keys()]).toEqual(["/test/base/workflows-model.json"]);
  expect(await workflowModelPreference.load()).toBe("agent:Clinic model");
  expect(fs.rename).toHaveBeenCalled();
});
it("reads a legacy Intelligent default as not selected", async () => {
  files.set("/test/base/workflows-model.json", '{"mode":"intelligent"}');
  expect(await workflowModelPreference.load()).toBeNull();
});
it("keeps the previous Private selection when a replacement fails", async () => {
  files.set("/test/base/workflows-model.json", '{"mode":"private"}');
  fs.rename.mockRejectedValueOnce(Error("disk full"));
  await expect(workflowModelPreference.save("agent:Clinic model")).rejects.toThrow("disk full");
  expect(await workflowModelPreference.load()).toBe("private");
  expect(files.size).toBe(1);
});
it("never treats damaged preferences as permission to use Intelligent", async () => {
  files.set("/test/base/workflows-model.json", "{");
  await expect(workflowModelPreference.load()).rejects.toThrow();
  expect(fs.writeTextFile).not.toHaveBeenCalled();
});

it("persists only the custom agent reference, not its credentials", async () => {
  await workflowModelPreference.save("agent:Clinic model");
  expect(await workflowModelPreference.load()).toBe("agent:Clinic model");
  expect(files.get("/test/base/workflows-model.json")).toBe('{"mode":"agent:Clinic model"}');
});
