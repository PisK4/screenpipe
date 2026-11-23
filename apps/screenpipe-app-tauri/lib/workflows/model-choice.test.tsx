// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { WorkflowModelControl, parseWorkflowModel } from "@screenpipe/workflows-ui";
afterEach(cleanup);
it("offers no built-in model and points to the selected agent instead", async () => {
  const preference = { load: async () => null, save: vi.fn() };
  render(<WorkflowModelControl preference={preference} />);
  const trigger = screen.getByRole("button", { name: "Workflows AI" });
  await waitFor(() => expect(trigger).toHaveTextContent("Choose AI"));
  fireEvent.click(trigger);
  expect(screen.queryAllByRole("menuitemradio")).toHaveLength(0);
  expect(screen.getByRole("dialog", { name: "Workflows AI" })).toHaveTextContent("Choose an AI agent in Settings");
  expect(screen.queryByText(/Intelligent/)).toBeNull();
  expect(preference.save).not.toHaveBeenCalled();
});
it("keeps a legacy Private selection visible and explains it is retired", async () => {
  render(<WorkflowModelControl preference={{ load: async () => "private", save: vi.fn() }} />);
  const trigger = screen.getByRole("button", { name: "Workflows AI" });
  await waitFor(() => expect(trigger).toHaveTextContent("Private (retired)"));
  fireEvent.click(trigger);
  expect(screen.getByRole("alert")).toHaveTextContent("no longer available");
});
it("reports an unreadable choice instead of silently choosing a hosted default", async () => {
  render(<WorkflowModelControl preference={{ load: async () => { throw Error("bad disk"); }, save: vi.fn() }} />);
  await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Could not read"));
  expect(screen.getByRole("button", { name: "Workflows AI" })).toHaveTextContent("Choose AI");
});
it("reads legacy choices without inventing a selection", () => {
  expect(parseWorkflowModel(null)).toBeNull();
  expect(parseWorkflowModel('{"mode":"intelligent"}')).toBeNull();
  expect(parseWorkflowModel('{"mode":"private"}')).toBe("private");
  expect(parseWorkflowModel('{"mode":"agent:my-agent"}')).toBe("agent:my-agent");
  for (const text of ["{", "null", '{"mode":"gpt"}', '{"mode":"preset:my-agent"}']) expect(() => parseWorkflowModel(text)).toThrow();
});
it("closes the explanation with Escape and returns focus", async () => {
  render(<WorkflowModelControl preference={{ load: async () => "agent:my-agent", save: vi.fn() }} />);
  const trigger=screen.getByRole("button",{name:"Workflows AI"});
  await waitFor(() => expect(trigger).toHaveTextContent("my-agent"));
  fireEvent.click(trigger);
  fireEvent.keyDown(screen.getByRole("dialog"),{key:"Escape"});
  expect(screen.queryByRole("dialog")).toBeNull();expect(trigger).toHaveFocus();
});
