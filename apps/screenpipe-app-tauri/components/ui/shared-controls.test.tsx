// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

beforeAll(() => {
  Element.prototype.scrollIntoView ||= () => {};
});

describe("shared controls contract", () => {
  it("keeps Button variants, ref forwarding, asChild and visible pressed feedback", () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn();
    render(
      <>
        <Button ref={ref} onClick={onClick}>Save</Button>
        <Button asChild variant="outline"><a href="#settings">Settings</a></Button>
        <Button disabled>Unavailable</Button>
      </>,
    );

    const save = screen.getByRole("button", { name: "Save" });
    expect(ref.current).toBe(save);
    expect(save).toHaveClass("font-sans", "transition-colors", "active:brightness-90", "focus-visible:ring-offset-2");
    fireEvent.click(save);
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "Settings" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Unavailable" })).toBeDisabled();
  });

  it("keeps Input refs, controlled values, slash propagation and invalid styling", () => {
    const ref = createRef<HTMLInputElement>();
    const onKeyDown = vi.fn();
    const parentKeyDown = vi.fn();
    render(
      <div onKeyDown={parentKeyDown}>
        <Input ref={ref} aria-invalid="true" value="initial" onChange={() => {}} onKeyDown={onKeyDown} />
      </div>,
    );

    const input = screen.getByRole("textbox");
    expect(ref.current).toBe(input);
    expect(input).toHaveValue("initial");
    expect(input).toHaveClass("font-sans", "focus-visible:ring-1", "aria-invalid:border-destructive");
    fireEvent.keyDown(input, { key: "/" });
    expect(onKeyDown).toHaveBeenCalledOnce();
    expect(parentKeyDown).not.toHaveBeenCalled();
  });

  it("keeps Radix Select selection and its distinct trigger/menu/item treatment", async () => {
    render(
      <Select defaultValue="ready">
        <SelectTrigger aria-label="Status"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="ready">Ready</SelectItem>
          <SelectItem value="paused">Paused</SelectItem>
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByRole("combobox", { name: "Status" });
    expect(trigger).toHaveClass("font-sans", "rounded-md", "focus-visible:ring-1");
    fireEvent.click(trigger);
    const listbox = await screen.findByRole("listbox");
    const paused = screen.getByRole("option", { name: "Paused" });
    expect(listbox).toHaveClass("rounded-lg");
    expect(paused).toHaveClass("font-sans", "rounded-sm");
    fireEvent.click(paused);
    await waitFor(() => expect(trigger).toHaveTextContent("Paused"));
  });

  it("keeps Switch controlled state, keyboard name, disabled state and motion scope", () => {
    const onCheckedChange = vi.fn();
    render(
      <>
        <Switch aria-label="Capture" checked={false} onCheckedChange={onCheckedChange} />
        <Switch aria-label="Unavailable" disabled />
      </>,
    );

    const toggle = screen.getByRole("switch", { name: "Capture" });
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(toggle).toHaveClass("rounded-full", "transition-colors", "focus-visible:ring-offset-2");
    fireEvent.click(toggle);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("switch", { name: "Unavailable" })).toBeDisabled();
  });

  it("keeps Tabs controlled selection and arrow-key navigation", async () => {
    render(
      <Tabs defaultValue="summary">
        <TabsList aria-label="View">
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
        </TabsList>
        <TabsContent value="summary">Summary panel</TabsContent>
        <TabsContent value="details">Details panel</TabsContent>
      </Tabs>,
    );

    const summary = screen.getByRole("tab", { name: "Summary" });
    expect(summary).toHaveClass("font-sans", "transition-colors", "focus-visible:ring-1");
    act(() => {
      summary.focus();
      fireEvent.keyDown(summary, { key: "ArrowRight", code: "ArrowRight" });
    });
    await waitFor(() => expect(screen.getByRole("tab", { name: "Details" })).toHaveAttribute("aria-selected", "true"));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Details panel");
  });

  it("keeps Dialog focus return and gives the close control a localized accessible name", async () => {
    render(
      <Dialog>
        <DialogTrigger asChild><Button>Open dialog</Button></DialogTrigger>
        <DialogContent>
          <DialogTitle>Dialog title</DialogTitle>
          <DialogDescription>Dialog description</DialogDescription>
        </DialogContent>
      </Dialog>,
    );

    const trigger = screen.getByRole("button", { name: "Open dialog" });
    fireEvent.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Dialog title" });
    expect(dialog).toHaveClass("rounded-lg", "max-h-[calc(100vh-2rem)]", "overflow-y-auto");
    expect(screen.getByRole("heading", { name: "Dialog title" })).toHaveClass("font-sans");
    const close = screen.getByRole("button", { name: "Close" });
    expect(close).toHaveClass("h-6", "w-6", "focus-visible:ring-1", "focus-visible:ring-offset-2");
    fireEvent.click(close);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });
});
