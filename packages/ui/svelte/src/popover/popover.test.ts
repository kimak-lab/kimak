import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import {
  PopoverRoot,
  PopoverClose as HeadlessClose,
  PopoverDescription as HeadlessDescription,
  PopoverTitle as HeadlessTitle,
  PopoverTrigger as HeadlessTrigger,
} from "@kimak/headless-svelte";
import { describe, expect, it } from "vitest";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  popoverContentAttrs,
} from "./index.js";
import Controlled from "./__fixtures__/controlled.svelte";
import Fixture from "./__fixtures__/popover.svelte";

describe("Popover sugar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Popover.Root).toBe(PopoverRoot);
    expect(Popover.Trigger).toBe(PopoverTrigger);
    expect(Popover.Content).toBe(PopoverContent);
    expect(Popover.Title).toBe(PopoverTitle);
    expect(Popover.Description).toBe(PopoverDescription);
    expect(Popover.Close).toBe(PopoverClose);
    expect([PopoverTrigger, PopoverTitle, PopoverDescription, PopoverClose]).toEqual([
      HeadlessTrigger,
      HeadlessTitle,
      HeadlessDescription,
      HeadlessClose,
    ]);
  });

  it("follows bind:open through the sugar root and forwards content attributes", async () => {
    const user = userEvent.setup();
    render(Controlled);
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByTestId("state")).toHaveTextContent("open");
    expect(screen.getByRole("dialog")).toHaveAttribute("data-testid", "content");
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Open from outside" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("portals positioner and content to document.body", async () => {
    const user = userEvent.setup();
    render(Fixture);
    await user.click(screen.getByRole("button", { name: "Open" }));
    const content = screen.getByRole("dialog");
    await waitFor(() => expect(content).toHaveAccessibleName("Library"));
    expect(screen.getByTestId("host").contains(content)).toBe(false);
    const positioner = content.parentElement;
    expect(positioner).toHaveAttribute("data-slot", "positioner");
    // Svelte portal host is a `display: contents` wrapper appended to body.
    expect(positioner?.parentElement?.parentElement).toBe(document.body);
  });

  it("renders inline when portalled is false and closes through usePopover", async () => {
    const user = userEvent.setup();
    render(Fixture, { portalled: false });
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByTestId("host").contains(screen.getByRole("dialog"))).toBe(true);
    await waitFor(() => expect(screen.getByRole("button", { name: "Tabler" })).toHaveFocus());
    await user.click(screen.getByRole("button", { name: "Tabler" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Open" })).toHaveFocus();
  });

  it("exposes look-only content attrs", () => {
    expect(popoverContentAttrs()).toEqual({ "data-scope": "popover", "data-slot": "content" });
  });
});
