import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import {
  CollapsibleContent as CollapsibleContentPart,
  CollapsibleRoot as CollapsibleRootPart,
  CollapsibleTrigger as CollapsibleTriggerPart,
} from "@kimak/headless-svelte/collapsible";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { describe, expect, it, vi } from "vitest";
import BoundExample from "./__fixtures__/bound-example.svelte";
import Example from "./__fixtures__/example.svelte";
import HostExample from "./__fixtures__/host-example.svelte";
import SummaryExample from "./__fixtures__/summary-example.svelte";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
  useCollapsible,
} from "./index.js";

const trigger = () => screen.getByRole("button", { name: "Details" });

describe("Collapsible sugar", () => {
  it("exposes the headless parts as flat exports and static members", () => {
    expect(CollapsibleRoot).toBe(CollapsibleRootPart);
    expect(CollapsibleTrigger).toBe(CollapsibleTriggerPart);
    expect(CollapsibleContent).toBe(CollapsibleContentPart);
    expect(Collapsible.Root).toBe(CollapsibleRootPart);
    expect(Collapsible.Trigger).toBe(CollapsibleTriggerPart);
    expect(Collapsible.Content).toBe(CollapsibleContentPart);
    expect(typeof useCollapsible).toBe("function");
  });

  it("renders the parts with the collapsible anatomy", () => {
    const { container } = render(Example, { defaultOpen: true });
    expect(
      container.querySelector('[data-scope="collapsible"][data-slot="root"]'),
    ).toBeInTheDocument();
    expect(trigger()).toHaveAttribute("data-scope", "collapsible");
    expect(trigger()).toHaveAttribute("data-slot", "trigger");
    expect(screen.getByText("The details.")).toHaveAttribute("data-slot", "content");
  });

  it("writes no look attributes", () => {
    const { container } = render(Example, { defaultOpen: true });
    for (const node of [
      container.querySelector('[data-slot="root"]'),
      trigger(),
      screen.getByText("The details."),
    ]) {
      expect(node).not.toHaveAttribute("data-variant");
      expect(node).not.toHaveAttribute("data-size");
    }
  });

  it("behaves as a collapsible", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(Example, { onOpenChange });
    expect(screen.queryByText("The details.")).toBeNull();
    await user.click(trigger());
    expect(screen.getByText("The details.")).toBeInTheDocument();
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
  });

  it("exposes useCollapsible", async () => {
    const user = userEvent.setup();
    render(SummaryExample);
    expect(screen.getByRole("status")).toHaveTextContent("Show");
    await user.click(trigger());
    expect(screen.getByRole("status")).toHaveTextContent("Hide");
  });

  it("follows bind:open through the sugar root", async () => {
    const user = userEvent.setup();
    render(BoundExample);
    // The bound variable starts undefined: the content is closed and a click still writes back.
    expect(screen.getByRole("status")).toHaveTextContent("undefined");
    expect(screen.queryByText("The details.")).toBeNull();
    await user.click(trigger());
    expect(screen.getByRole("status")).toHaveTextContent("open");
    expect(screen.getByText("The details.")).toBeInTheDocument();
    await user.click(trigger());
    expect(screen.getByRole("status")).toHaveTextContent("closed");
    await user.click(screen.getByRole("button", { name: "Open from outside" }));
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("The details.")).toBeInTheDocument();
  });

  it("forwards host attributes and refs to every part", () => {
    const rootRef = vi.fn();
    const triggerRef = vi.fn();
    const contentRef = vi.fn();
    render(HostExample, { rootRef, triggerRef, contentRef });
    const root = screen.getByTestId("root");
    expect(root).toHaveClass("collapsible");
    expect(root).toHaveAttribute("data-slot", "root");
    expect(rootRef).toHaveBeenCalledWith(root);
    expect(trigger()).toHaveClass("trigger");
    expect(triggerRef).toHaveBeenCalledWith(trigger());
    expect(screen.getByText("The details.")).toHaveClass("content");
    expect(contentRef).toHaveBeenCalledWith(screen.getByText("The details."));
  });

  it("has no axe violations", async () => {
    const { container } = render(Example, { defaultOpen: true });
    await waitFor(() => expect(trigger()).toHaveAttribute("aria-controls"));
    await expectNoAxeViolations(container);
  });
});
