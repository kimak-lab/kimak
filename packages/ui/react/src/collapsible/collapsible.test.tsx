import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  CollapsibleContent as CollapsibleContentPart,
  CollapsibleRoot as CollapsibleRootPart,
  CollapsibleTrigger as CollapsibleTriggerPart,
} from "@kimak/headless-react/collapsible";
import { expectNoAxeViolations } from "@kimak/test-utils";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
  useCollapsible,
  type CollapsibleProps,
} from "./index.js";

function Example(props: Omit<CollapsibleProps, "children">) {
  return (
    <Collapsible {...props}>
      <CollapsibleTrigger>Details</CollapsibleTrigger>
      <CollapsibleContent>The details.</CollapsibleContent>
    </Collapsible>
  );
}

const trigger = () => screen.getByRole("button", { name: "Details" });

describe("Collapsible sugar", () => {
  it("exposes the headless parts as flat exports and static members", () => {
    expect(CollapsibleRoot).toBe(CollapsibleRootPart);
    expect(CollapsibleTrigger).toBe(CollapsibleTriggerPart);
    expect(CollapsibleContent).toBe(CollapsibleContentPart);
    expect(Collapsible.Root).toBe(CollapsibleRootPart);
    expect(Collapsible.Trigger).toBe(CollapsibleTriggerPart);
    expect(Collapsible.Content).toBe(CollapsibleContentPart);
  });

  it("renders the parts with the collapsible anatomy", () => {
    const { container } = render(<Example defaultOpen />);
    expect(
      container.querySelector('[data-scope="collapsible"][data-slot="root"]'),
    ).toBeInTheDocument();
    expect(trigger()).toHaveAttribute("data-scope", "collapsible");
    expect(trigger()).toHaveAttribute("data-slot", "trigger");
    expect(screen.getByText("The details.")).toHaveAttribute("data-slot", "content");
  });

  it("writes no look attributes", () => {
    const { container } = render(<Example defaultOpen />);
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
    render(<Example onOpenChange={onOpenChange} />);
    expect(screen.queryByText("The details.")).toBeNull();
    await user.click(trigger());
    expect(screen.getByText("The details.")).toBeInTheDocument();
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
  });

  it("exposes useCollapsible", async () => {
    const user = userEvent.setup();
    function Label() {
      return <span data-testid="label">{useCollapsible().open ? "Hide" : "Show"}</span>;
    }
    render(
      <Collapsible>
        <CollapsibleTrigger>Details</CollapsibleTrigger>
        <Label />
      </Collapsible>,
    );
    expect(screen.getByTestId("label")).toHaveTextContent("Show");
    await user.click(trigger());
    expect(screen.getByTestId("label")).toHaveTextContent("Hide");
  });

  it("forwards host attributes and refs to every part", () => {
    const rootRef = vi.fn();
    const triggerRef = vi.fn();
    const contentRef = vi.fn();
    const { container } = render(
      <Collapsible defaultOpen ref={rootRef} className="collapsible" data-testid="root">
        <CollapsibleTrigger ref={triggerRef} className="trigger">
          Details
        </CollapsibleTrigger>
        <CollapsibleContent ref={contentRef} className="content">
          The details.
        </CollapsibleContent>
      </Collapsible>,
    );
    const root = container.querySelector('[data-slot="root"]');
    expect(root).toHaveClass("collapsible");
    expect(root).toHaveAttribute("data-testid", "root");
    expect(rootRef).toHaveBeenCalledWith(root);
    expect(trigger()).toHaveClass("trigger");
    expect(triggerRef).toHaveBeenCalledWith(trigger());
    expect(screen.getByText("The details.")).toHaveClass("content");
    expect(contentRef).toHaveBeenCalledWith(screen.getByText("The details."));
  });

  it("has no axe violations", async () => {
    const { container } = render(<Example defaultOpen />);
    await expectNoAxeViolations(container);
  });
});
