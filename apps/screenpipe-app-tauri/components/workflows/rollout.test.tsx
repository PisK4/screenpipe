// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
import { beforeEach, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("@/lib/api", () => ({ localFetch: state.fetch }));
import { startWorkflowJob } from "@/lib/workflows/scheduled-discovery";
beforeEach(() => { state.fetch.mockReset().mockResolvedValue(new Response("{}")); });

it("waits for engine acknowledgement before installing or running a workflow", async () => {
  let resolve!: (value: Response) => void;
  state.fetch.mockImplementationOnce(() => new Promise<Response>(done => { resolve = done; }));
  const started = startWorkflowJob();
  expect(state.fetch).toHaveBeenCalledTimes(1);
  expect(state.fetch.mock.calls[0][0]).toBe("/workflows/rollout");
  resolve(new Response("{}", { status: 503 }));
  await expect(started).rejects.toThrow("Could not confirm Workflows access");
  expect(state.fetch).toHaveBeenCalledTimes(1);
});

it("acknowledges the local grant before dispatching the selected stage", async () => {
  state.fetch.mockImplementation(async (path: string) => {
    if (path === "/workflows/rollout" || path.endsWith("/install")) return new Response("{}");
    if (path.includes("/executions?")) return new Response(JSON.stringify({ data: [] }));
    if (path.includes("/workflows/workspace")) return new Response(JSON.stringify({ ready: path.endsWith("workflow-discover") }));
    if (path.endsWith("/run")) return new Response(JSON.stringify({ execution_id: 12 }));
    return new Response(JSON.stringify({ data: { config: { enabled: true } } }));
  });
  expect(await startWorkflowJob()).toMatchObject({ id: "workflow-discover:12", status: "queued" });
  expect(state.fetch.mock.calls[0][0]).toBe("/workflows/rollout");
  expect(JSON.parse(state.fetch.mock.calls[0][1].body)).toEqual({ enabled: true });
  expect(state.fetch.mock.calls.at(-1)![0]).toBe("/pipes/workflow-discover/run");
});