import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import {
  TooltipProvider as TooltipProviderPart,
  TooltipRoot,
  TooltipTrigger as TooltipTriggerPart,
} from "@kimak/headless-svelte";
import { describe, expect, it } from "vitest";
import Bound from "./__fixtures__/bound.svelte";
import Fixture from "./__fixtures__/tooltip.svelte";
import ProviderFixture from "./__fixtures__/provider.svelte";
import StatusExample from "./__fixtures__/status-example.svelte";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./index.js";

const trigger = (name = "Save") => screen.getByRole("button", { name });

describe("Tooltip sugar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Tooltip.Root).toBe(TooltipRoot);
    expect(Tooltip.Provider).toBe(TooltipProvider);
    expect(Tooltip.Trigger).toBe(TooltipTrigger);
    expect(Tooltip.Content).toBe(TooltipContent);
    expect(TooltipProvider).toBe(TooltipProviderPart);
    expect(TooltipTrigger).toBe(TooltipTriggerPart);
    expect(TooltipRoot).not.toHaveProperty("Trigger");
  });

  it("bundles the portal, the positioner, the content, and an arrow", async () => {
    const user = userEvent.setup();
    render(Fixture);
    expect(screen.queryByRole("tooltip")).toBeNull();
    await user.hover(trigger());

    const content = await screen.findByRole("tooltip");
    expect(screen.getByTestId("host").contains(content)).toBe(false);
    expect(content).toHaveTextContent("Save the document");
    expect(content.parentElement).toHaveAttribute("data-slot", "positioner");
    // Svelte portal host is a `display: contents` wrapper appended to body.
    expect(content.parentElement?.parentElement?.parentElement).toBe(document.body);
    expect(content.querySelector('[data-slot="arrow"]')).toHaveAttribute("aria-hidden", "true");
    await waitFor(() => expect(trigger()).toHaveAccessibleDescription("Save the document"));
  });

  it("leaves the arrow out with showArrow false", async () => {
    const user = userEvent.setup();
    render(Fixture, { contentProps: { showArrow: false } });
    await user.hover(trigger());
    expect(await screen.findByRole("tooltip")).toBeInTheDocument();
    expect(document.querySelector('[data-slot="arrow"]')).toBeNull();
  });

  it("renders into the container option", async () => {
    const user = userEvent.setup();
    const target = document.createElement("div");
    document.body.append(target);
    render(Fixture, { contentProps: { container: target } });
    await user.hover(trigger());
    expect(target).toContainElement(await screen.findByRole("tooltip"));
  });

  it("forwards host attributes to the content and to the trigger", async () => {
    const user = userEvent.setup();
    render(Fixture, {
      triggerProps: { class: "trigger", "data-testid": "trigger" },
      contentProps: { class: "bubble", "data-testid": "bubble", "data-size": "sm" },
    });
    await user.hover(screen.getByTestId("trigger"));
    const content = await screen.findByTestId("bubble");
    expect(content).toHaveClass("bubble");
    expect(content).toHaveAttribute("data-size", "sm");
    expect(content).toHaveAttribute("role", "tooltip");
    expect(content).toHaveAttribute("data-slot", "content");
    expect(screen.getByTestId("trigger")).toHaveClass("trigger");
  });

  it("keeps the content mounted while closed with forceMount", () => {
    render(Fixture, { rootProps: { openDelay: 700 }, contentProps: { forceMount: true } });
    expect(screen.getByRole("tooltip")).toHaveAttribute("data-state", "closed");
  });

  it("passes side, align, and sideOffset from the root to the content", async () => {
    render(Fixture, {
      rootProps: { defaultOpen: true, side: "right", align: "end", sideOffset: 12 },
    });
    const content = await screen.findByRole("tooltip");
    expect(content).toHaveAttribute("data-side", "right");
    expect(content).toHaveAttribute("data-align", "end");
  });

  it("shares one open tooltip per provider", async () => {
    const user = userEvent.setup();
    render(ProviderFixture);
    await user.hover(trigger("Bold"));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Bold text");
    await user.hover(trigger("Italic"));
    await waitFor(() => expect(screen.getAllByRole("tooltip")).toHaveLength(1));
    expect(screen.getByRole("tooltip")).toHaveTextContent("Italic text");
  });

  it("closes through useTooltip", async () => {
    const user = userEvent.setup();
    render(StatusExample);
    expect(screen.getByTestId("status")).toHaveTextContent("open");
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeNull());
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("closed"));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("follows bind:open through the sugar root", async () => {
    const user = userEvent.setup();
    render(Bound);
    await user.hover(trigger());
    expect(await screen.findByTestId("content")).toBeInTheDocument();
    expect(screen.getByTestId("state")).toHaveTextContent("open");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByTestId("state")).toHaveTextContent("closed"));
    expect(screen.queryByRole("tooltip")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Open from outside" }));
    expect(await screen.findByRole("tooltip")).toBeInTheDocument();
  });
});
