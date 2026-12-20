import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { memo, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { popoverSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverPositioner,
  PopoverRoot,
  PopoverTitle,
  PopoverTrigger,
  usePopover,
  type PopoverRootProps,
} from "./index.js";

function Example(
  props: Omit<PopoverRootProps, "children"> & { withTitle?: boolean; forceMount?: boolean },
) {
  const { withTitle = true, forceMount, ...rootProps } = props;
  return (
    <>
      <PopoverRoot {...rootProps}>
        <PopoverTrigger>Settings</PopoverTrigger>
        <PopoverPositioner forceMount={forceMount}>
          <PopoverContent forceMount={forceMount}>
            {withTitle ? <PopoverTitle>Display</PopoverTitle> : null}
            <PopoverDescription>Pick a density.</PopoverDescription>
            <button type="button">Compact</button>
            <PopoverClose>Done</PopoverClose>
          </PopoverContent>
        </PopoverPositioner>
      </PopoverRoot>
      <button type="button">Outside</button>
    </>
  );
}

const trigger = () => screen.getByRole("button", { name: "Settings" });
const dialog = () => screen.queryByRole("dialog");

/**
 * Simulates a CSS exit animation: while it runs, `getAnimations` on a closing presence node
 * (or an ancestor of one) reports it, the way a `[data-state="closed"]` keyframe would.
 */
function stubExitAnimation() {
  let settle = () => {};
  const animation = {
    playState: "running" as AnimationPlayState,
    effect: {
      getTiming: () => ({ iterations: 1 }),
      getComputedTiming: () => ({ endTime: 150 }),
    },
    finished: new Promise<void>((resolve) => {
      settle = resolve;
    }),
  };
  Object.defineProperty(Element.prototype, "getAnimations", {
    configurable: true,
    value(this: Element) {
      const closing =
        this.matches('[data-state="closed"]') ||
        this.querySelector('[data-slot="content"][data-state="closed"]') !== null;
      return closing && animation.playState === "running" ? [animation] : [];
    },
  });
  return {
    finish() {
      animation.playState = "finished";
      settle();
    },
  };
}

describe("Popover", () => {
  afterEach(() => {
    delete (Element.prototype as Partial<Element>).getAnimations;
  });

  it("exposes each part as a flat export and a namespace member", () => {
    expect(Popover).toEqual({
      Root: PopoverRoot,
      Trigger: PopoverTrigger,
      Positioner: PopoverPositioner,
      Content: PopoverContent,
      Title: PopoverTitle,
      Description: PopoverDescription,
      Close: PopoverClose,
    });
  });

  it("throws when a part is used outside its root", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<PopoverTrigger>Settings</PopoverTrigger>)).toThrow(
      "[kimak] Popover parts must be wrapped in PopoverRoot",
    );
    vi.restoreAllMocks();
  });

  it("does not mount content while closed", () => {
    render(<Example />);
    expect(trigger()).toHaveAttribute("data-scope", "popover");
    expect(trigger()).toHaveAttribute("data-slot", "trigger");
    expect(trigger()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).not.toHaveAttribute("aria-controls");
    expect(dialog()).toBeNull();
  });

  it("opens on click, wires aria, and moves focus into content", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());

    const content = screen.getByRole("dialog", { name: "Display" });
    expect(content).toHaveAttribute("data-state", "open");
    expect(content).toHaveAttribute("data-side", "bottom");
    expect(content).toHaveAccessibleDescription("Pick a density.");
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger()).toHaveAttribute("aria-controls", content.id);
    expect(trigger()).toHaveAttribute("data-state", "open");
    expect(screen.getByRole("button", { name: "Compact" })).toHaveFocus();

    const positioner = content.parentElement;
    expect(positioner).toHaveAttribute("data-slot", "positioner");
    expect(positioner?.style.position).toBe("fixed");
  });

  it("omits aria-labelledby when no title is rendered", async () => {
    const user = userEvent.setup();
    render(<Example withTitle={false} />);
    await user.click(trigger());
    expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-labelledby");
  });

  it.each(popoverSpec.keyboard)("$code on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    render(<Example />);

    switch (binding.code) {
      case "Enter":
      case "Space": {
        trigger().focus();
        await press(user, binding);
        expect(dialog()).not.toBeNull();
        trigger().focus();
        await press(user, binding);
        expect(dialog()).toBeNull();
        return;
      }
      case "Escape": {
        await user.click(trigger());
        expect(dialog()).not.toBeNull();
        await press(user, binding);
        expect(dialog()).toBeNull();
        expect(trigger()).toHaveFocus();
        return;
      }
      case "Tab": {
        await user.click(trigger());
        screen.getByRole("button", { name: "Done" }).focus();
        await press(user, binding);
        expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
        expect(dialog()).toBeNull();
        return;
      }
      default: {
        const exhaustive: never = binding;
        throw new Error(`Unhandled binding ${String(exhaustive)}`);
      }
    }
  });

  it("closes on pointer down outside without stealing focus back", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(dialog()).toBeNull();
    expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
  });

  it("stays open on outside interaction when closeOnInteractOutside is false", async () => {
    const user = userEvent.setup();
    render(<Example closeOnInteractOutside={false} />);
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(dialog()).not.toBeNull();
  });

  it("closes from Popover.Close and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Example onOpenChange={onOpenChange} />);
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(dialog()).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("follows a controlled open prop", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <span data-testid="state">{open ? "open" : "closed"}</span>
          <Example open={open} onOpenChange={setOpen} />
        </>
      );
    }
    render(<Controlled />);
    await user.click(trigger());
    expect(screen.getByTestId("state")).toHaveTextContent("open");
    expect(dialog()).not.toBeNull();
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    expect(dialog()).toBeNull();
  });

  it("merges render onto the trigger", () => {
    render(
      <PopoverRoot>
        <PopoverTrigger render={<button type="button" data-testid="custom" />}>Open</PopoverTrigger>
      </PopoverRoot>,
    );
    const custom = screen.getByTestId("custom");
    expect(custom).toHaveAttribute("data-slot", "trigger");
    expect(custom).toHaveAttribute("aria-haspopup", "dialog");
  });

  it("omits native button attributes when the trigger is rendered as another element", () => {
    render(
      <PopoverRoot>
        <PopoverTrigger render={<span tabIndex={0} data-testid="custom" />}>Open</PopoverTrigger>
      </PopoverRoot>,
    );
    const custom = screen.getByTestId("custom");
    expect(custom.tagName).toBe("SPAN");
    expect(custom).not.toHaveAttribute("type");
    expect(custom).toHaveAttribute("data-slot", "trigger");
    expect(custom).toHaveAttribute("aria-haspopup", "dialog");
  });

  it("keeps content mounted until its exit animation finishes", async () => {
    const user = userEvent.setup();
    const exit = stubExitAnimation();
    render(<Example />);
    await user.click(trigger());
    const content = screen.getByRole("dialog");

    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
    expect(content.parentElement).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).toHaveFocus();

    exit.finish();
    await waitFor(() => expect(dialog()).toBeNull());
    expect(document.querySelector('[data-slot="positioner"]')).toBeNull();
  });

  it("stays mounted when reopened during the exit animation", async () => {
    const user = userEvent.setup();
    const exit = stubExitAnimation();
    render(<Example />);
    await user.click(trigger());
    const content = screen.getByRole("dialog");

    await user.keyboard("{Escape}");
    expect(content).toHaveAttribute("data-state", "closed");
    await user.click(trigger());
    expect(screen.getByRole("dialog")).toBe(content);
    expect(content).toHaveAttribute("data-state", "open");

    exit.finish();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.getByRole("dialog")).toBe(content);
    expect(content).toHaveAttribute("data-state", "open");
  });

  it("keeps content mounted while closed with forceMount", async () => {
    const user = userEvent.setup();
    render(<Example forceMount />);
    const content = screen.getByRole("dialog");
    expect(content).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger());
    expect(content).toHaveAttribute("data-state", "open");
    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
  });

  it("updates a part behind React.memo when a controlled prop changes", async () => {
    const user = userEvent.setup();
    const MemoTrigger = memo(function MemoTrigger() {
      return <PopoverTrigger>Settings</PopoverTrigger>;
    });
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen((current) => !current)}>
            External
          </button>
          <PopoverRoot open={open} onOpenChange={setOpen}>
            <MemoTrigger />
          </PopoverRoot>
        </>
      );
    }
    render(<Controlled />);
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    await user.click(screen.getByRole("button", { name: "External" }));
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger()).toHaveAttribute("data-state", "open");
  });

  it("does not re-attach part refs when the popover re-renders", async () => {
    const user = userEvent.setup();
    const triggerRef = vi.fn();
    const contentRef = vi.fn();
    function Counter() {
      const [count, setCount] = useState(0);
      return (
        <PopoverRoot defaultOpen>
          <PopoverTrigger ref={triggerRef}>Settings</PopoverTrigger>
          <PopoverPositioner>
            <PopoverContent ref={contentRef}>
              <button type="button" onClick={() => setCount((current) => current + 1)}>
                Count {count}
              </button>
            </PopoverContent>
          </PopoverPositioner>
        </PopoverRoot>
      );
    }
    render(<Counter />);
    await user.click(screen.getByRole("button", { name: "Count 0" }));
    await user.click(screen.getByRole("button", { name: "Count 1" }));

    expect(triggerRef.mock.calls).toEqual([[trigger()]]);
    expect(contentRef.mock.calls).toEqual([[screen.getByRole("dialog")]]);
  });

  it("re-renders usePopover consumers when the popover opens", async () => {
    const user = userEvent.setup();
    function State() {
      return <span data-testid="state">{usePopover().open ? "open" : "closed"}</span>;
    }
    render(
      <PopoverRoot>
        <PopoverTrigger>Settings</PopoverTrigger>
        <State />
      </PopoverRoot>,
    );
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    await user.click(trigger());
    expect(screen.getByTestId("state")).toHaveTextContent("open");
  });

  it("has no axe violations", async () => {
    const user = userEvent.setup();
    const { container } = render(<Example />);
    await user.click(trigger());
    expect(dialog()).not.toBeNull();
    await expectNoAxeViolations(container);
  });
});
