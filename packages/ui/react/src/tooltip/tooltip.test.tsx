import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  TooltipProvider as TooltipProviderPart,
  TooltipRoot,
  TooltipTrigger as TooltipTriggerPart,
} from "@kimak/headless-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, useTooltip } from "./index.js";

function Status() {
  return <span data-testid="status">{useTooltip().open ? "open" : "closed"}</span>;
}

describe("Tooltip sugar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Tooltip.Root).toBe(TooltipRoot);
    expect(Tooltip.Provider).toBe(TooltipProvider);
    expect(Tooltip.Trigger).toBe(TooltipTrigger);
    expect(Tooltip.Content).toBe(TooltipContent);
    expect(TooltipProvider).toBe(TooltipProviderPart);
    expect(TooltipTrigger).toBe(TooltipTriggerPart);
  });

  it("bundles the portal, the positioner, the content, and an arrow", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Tooltip openDelay={0}>
        <TooltipTrigger>Save</TooltipTrigger>
        <TooltipContent>Save the document</TooltipContent>
      </Tooltip>,
    );
    expect(screen.queryByRole("tooltip")).toBeNull();
    await user.hover(screen.getByRole("button", { name: "Save" }));

    const content = screen.getByRole("tooltip");
    expect(container.contains(content)).toBe(false);
    expect(content).toHaveTextContent("Save the document");
    expect(content.parentElement).toHaveAttribute("data-slot", "positioner");
    expect(content.parentElement?.parentElement).toBe(document.body);
    expect(content.querySelector('[data-slot="arrow"]')).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("button", { name: "Save" })).toHaveAccessibleDescription(
      "Save the document",
    );
  });

  it("leaves the arrow out with showArrow false", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip openDelay={0}>
        <TooltipTrigger>Save</TooltipTrigger>
        <TooltipContent showArrow={false}>Save the document</TooltipContent>
      </Tooltip>,
    );
    await user.hover(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    expect(document.querySelector('[data-slot="arrow"]')).toBeNull();
  });

  it("renders into the container option", async () => {
    const user = userEvent.setup();
    const target = document.createElement("div");
    document.body.append(target);
    render(
      <Tooltip openDelay={0}>
        <TooltipTrigger>Save</TooltipTrigger>
        <TooltipContent container={target}>Save the document</TooltipContent>
      </Tooltip>,
    );
    await user.hover(screen.getByRole("button", { name: "Save" }));
    expect(target).toContainElement(screen.getByRole("tooltip"));
  });

  it("forwards host attributes to the content and to the trigger", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip openDelay={0}>
        <TooltipTrigger className="trigger" data-testid="trigger">
          Save
        </TooltipTrigger>
        <TooltipContent className="bubble" data-testid="bubble" data-size="sm">
          Save the document
        </TooltipContent>
      </Tooltip>,
    );
    await user.hover(screen.getByTestId("trigger"));
    const content = screen.getByTestId("bubble");
    expect(content).toHaveClass("bubble");
    expect(content).toHaveAttribute("data-size", "sm");
    expect(content).toHaveAttribute("role", "tooltip");
    expect(content).toHaveAttribute("data-slot", "content");
    expect(screen.getByTestId("trigger")).toHaveClass("trigger");
  });

  it("keeps the content mounted while closed with forceMount", () => {
    render(
      <Tooltip>
        <TooltipTrigger>Save</TooltipTrigger>
        <TooltipContent forceMount>Save the document</TooltipContent>
      </Tooltip>,
    );
    expect(screen.getByRole("tooltip")).toHaveAttribute("data-state", "closed");
  });

  it("passes side, align, and sideOffset from the root to the content", () => {
    render(
      <Tooltip defaultOpen side="right" align="end" sideOffset={12}>
        <TooltipTrigger>Save</TooltipTrigger>
        <TooltipContent>Save the document</TooltipContent>
      </Tooltip>,
    );
    const content = screen.getByRole("tooltip");
    expect(content).toHaveAttribute("data-side", "right");
    expect(content).toHaveAttribute("data-align", "end");
  });

  it("shares one open tooltip per provider", async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider openDelay={0}>
        <Tooltip>
          <TooltipTrigger>Bold</TooltipTrigger>
          <TooltipContent>Bold text</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger>Italic</TooltipTrigger>
          <TooltipContent>Italic text</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    await user.hover(screen.getByRole("button", { name: "Bold" }));
    expect(screen.getByRole("tooltip")).toHaveTextContent("Bold text");
    await user.hover(screen.getByRole("button", { name: "Italic" }));
    expect(screen.getAllByRole("tooltip")).toHaveLength(1);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Italic text");
  });

  it("closes through useTooltip", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip defaultOpen>
        <TooltipTrigger>Save</TooltipTrigger>
        <TooltipContent>Save the document</TooltipContent>
        <Status />
      </Tooltip>,
    );
    expect(screen.getByTestId("status")).toHaveTextContent("open");
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("status")).toHaveTextContent("closed");
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});
