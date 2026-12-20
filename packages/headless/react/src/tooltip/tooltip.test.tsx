import { act, configure, getConfig, render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { memo, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { tooltipSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { ButtonRoot } from "../button/index.js";
import {
  DialogClose,
  DialogContent,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from "../dialog/index.js";
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipPortal,
  TooltipPositioner,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
  useTooltip,
  type TooltipRootProps,
} from "./index.js";

function Example(
  props: Omit<TooltipRootProps, "children"> & {
    label?: string;
    text?: string;
    forceMount?: boolean;
    withArrow?: boolean;
  },
) {
  const { label = "Save", text = "Save the document", forceMount, withArrow, ...rootProps } = props;
  return (
    <>
      <TooltipRoot {...rootProps}>
        <TooltipTrigger>{label}</TooltipTrigger>
        <TooltipPortal>
          <TooltipPositioner forceMount={forceMount}>
            <TooltipContent forceMount={forceMount}>
              {text}
              {withArrow ? <TooltipArrow /> : null}
            </TooltipContent>
          </TooltipPositioner>
        </TooltipPortal>
      </TooltipRoot>
      <button type="button">Outside</button>
    </>
  );
}

const trigger = (name = "Save") => screen.getByRole("button", { name });
const tooltip = () => screen.queryByRole("tooltip");

/** Focuses an element the way a keyboard user arrives on it, inside `act`. */
function focus(element: HTMLElement) {
  act(() => element.focus());
}

/** Runs fake timers inside `act`, so the state updates they cause are flushed. */
function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

/**
 * Moves the pointer off whatever it rests on and away from the page's tooltips, in two steps like
 * a real pointer: `pointerleave` carries the first position outside, and the move that follows
 * leaves the safe area the tooltip keeps for a pointer on its way to the content.
 */
async function moveAway(user: UserEvent) {
  await user.pointer({ target: document.body, coords: { clientX: 300, clientY: 300 } });
  await user.pointer({ target: document.body, coords: { clientX: 900, clientY: 900 } });
}

function setup() {
  return userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
}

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

describe("Tooltip", () => {
  const { asyncWrapper } = getConfig();

  beforeEach(() => {
    vi.useFakeTimers();
    // Testing Library waits one `setTimeout(0)` after every user-event call and only advances
    // fake timers for Jest, so with Vitest's fake timers it would wait forever.
    configure({ asyncWrapper: async (callback) => await callback() });
  });

  afterEach(() => {
    delete (Element.prototype as Partial<Element>).getAnimations;
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
    configure({ asyncWrapper });
  });

  it("exposes each part as a flat export and a namespace member", () => {
    expect(Tooltip).toEqual({
      Provider: TooltipProvider,
      Root: TooltipRoot,
      Trigger: TooltipTrigger,
      Portal: TooltipPortal,
      Positioner: TooltipPositioner,
      Content: TooltipContent,
      Arrow: TooltipArrow,
    });
  });

  it("throws when a part is used outside its root", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<TooltipTrigger>Save</TooltipTrigger>)).toThrow(
      "[kimak] Tooltip parts must be wrapped in TooltipRoot",
    );
  });

  it("does not mount content while closed", () => {
    render(<Example />);
    expect(trigger()).toHaveAttribute("data-scope", "tooltip");
    expect(trigger()).toHaveAttribute("data-slot", "trigger");
    expect(trigger()).toHaveAttribute("data-state", "closed");
    expect(trigger()).not.toHaveAttribute("aria-describedby");
    expect(tooltip()).toBeNull();
  });

  it.each(tooltipSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = setup();
    render(<Example />);

    focus(trigger());
    expect(tooltip()).not.toBeNull();

    await press(user, binding);
    switch (binding.code) {
      case "Escape": {
        expect(tooltip()).toBeNull();
        expect(trigger()).toHaveFocus();
        return;
      }
      case "Tab": {
        expect(tooltip()).toBeNull();
        expect(trigger()).not.toHaveFocus();
        expect(document.activeElement).toBe(
          "shift" in binding && binding.shift
            ? document.body
            : screen.getByRole("button", { name: "Outside" }),
        );
        return;
      }
      default: {
        const exhaustive: never = binding;
        throw new Error(`Unhandled binding ${String(exhaustive)}`);
      }
    }
  });

  it("opens after the open delay on hover and describes the trigger", async () => {
    const user = setup();
    render(<Example />);
    await user.hover(trigger());
    expect(tooltip()).toBeNull();
    advance(699);
    expect(tooltip()).toBeNull();
    advance(1);

    const content = screen.getByRole("tooltip");
    expect(content).toHaveTextContent("Save the document");
    expect(content).toHaveAttribute("data-state", "open");
    expect(content).not.toHaveAttribute("data-instant");
    expect(content).not.toHaveAttribute("tabindex");
    expect(trigger()).toHaveAttribute("data-state", "open");
    expect(trigger()).toHaveAttribute("aria-describedby", content.id);
    expect(trigger()).toHaveAccessibleDescription("Save the document");
    expect(content.parentElement).toHaveAttribute("data-slot", "positioner");
    expect(content.parentElement?.style.position).toBe("fixed");
    expect(content.parentElement?.parentElement).toBe(document.body);
  });

  it("cancels the open when the pointer leaves before the delay", async () => {
    const user = setup();
    render(<Example />);
    await user.hover(trigger());
    advance(400);
    await moveAway(user);
    advance(2000);
    expect(tooltip()).toBeNull();
  });

  it("closes after the close delay", async () => {
    const user = setup();
    render(<Example openDelay={0} closeDelay={200} />);
    await user.hover(trigger());
    expect(tooltip()).not.toBeNull();
    await moveAway(user);
    advance(199);
    expect(tooltip()).not.toBeNull();
    advance(1);
    expect(tooltip()).toBeNull();
  });

  it("opens at once on keyboard focus and marks the opening instant", async () => {
    const user = setup();
    render(<Example />);
    await user.tab();
    expect(trigger()).toHaveFocus();
    expect(screen.getByRole("tooltip")).toHaveAttribute("data-state", "open");
    expect(screen.getByRole("tooltip")).toHaveAttribute("data-instant");
    expect(trigger()).toHaveAttribute("data-state", "open");
  });

  it("does not open on focus that follows a pointer press", async () => {
    const user = setup();
    render(<Example />);
    await user.click(trigger());
    expect(trigger()).toHaveFocus();
    advance(2000);
    expect(tooltip()).toBeNull();
  });

  it("does not open on hover for a touch pointer", async () => {
    const user = setup();
    render(<Example openDelay={0} />);
    await user.pointer({ keys: "[TouchA]", target: trigger() });
    advance(2000);
    expect(tooltip()).toBeNull();
  });

  it("closes when the trigger is pressed, and stays open with closeOnPointerDown false", async () => {
    const user = setup();
    const { rerender } = render(<Example openDelay={0} />);
    await user.hover(trigger());
    expect(tooltip()).not.toBeNull();
    await user.click(trigger());
    expect(tooltip()).toBeNull();

    rerender(<Example openDelay={0} closeOnPointerDown={false} />);
    await moveAway(user);
    await user.hover(trigger());
    expect(tooltip()).not.toBeNull();
    await user.click(trigger());
    expect(tooltip()).not.toBeNull();
  });

  it("closes on Escape without moving focus", async () => {
    const user = setup();
    render(<Example />);
    focus(trigger());
    await user.keyboard("{Escape}");
    expect(tooltip()).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("stays open on Escape when closeOnEscape is false", async () => {
    const user = setup();
    render(<Example closeOnEscape={false} />);
    focus(trigger());
    await user.keyboard("{Escape}");
    expect(tooltip()).not.toBeNull();
  });

  it("closes on blur and on a press outside", async () => {
    const user = setup();
    render(<Example openDelay={0} />);
    await user.hover(trigger());
    expect(tooltip()).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(tooltip()).toBeNull();

    focus(trigger());
    expect(tooltip()).not.toBeNull();
    act(() => trigger().blur());
    expect(tooltip()).toBeNull();
  });

  it("stays open while the pointer moves from the trigger onto the content", async () => {
    const user = setup();
    render(<Example openDelay={0} />);
    await user.hover(trigger());
    const content = screen.getByRole("tooltip");
    await user.hover(content);
    advance(2000);
    expect(tooltip()).toBe(content);
    await moveAway(user);
    await user.pointer({ target: screen.getByRole("button", { name: "Outside" }) });
    expect(tooltip()).toBeNull();
  });

  it("does not open while disabled and closes when it becomes disabled", async () => {
    const user = setup();
    const flush = () => act(async () => {});
    const { rerender } = render(<Example openDelay={0} disabled />);
    await user.hover(trigger());
    focus(trigger());
    advance(2000);
    expect(tooltip()).toBeNull();

    rerender(<Example openDelay={0} />);
    act(() => trigger().blur());
    await moveAway(user);
    await user.hover(trigger());
    expect(tooltip()).not.toBeNull();
    rerender(<Example openDelay={0} disabled />);
    await flush();
    expect(tooltip()).toBeNull();
    rerender(<Example openDelay={0} />);
    await flush();
    expect(tooltip()).toBeNull();
  });

  it("reports data-side and data-align on the positioner, content, and arrow", async () => {
    const user = setup();
    render(<Example openDelay={0} withArrow side="bottom" align="start" />);
    await user.hover(trigger());
    const content = screen.getByRole("tooltip");
    const arrow = content.querySelector('[data-slot="arrow"]');
    for (const part of [content, content.parentElement, arrow]) {
      expect(part).toHaveAttribute("data-side", "bottom");
      expect(part).toHaveAttribute("data-align", "start");
    }
  });

  it("renders a decorative arrow inside the content", async () => {
    const user = setup();
    render(<Example openDelay={0} withArrow />);
    await user.hover(trigger());
    const content = screen.getByRole("tooltip");
    const arrow = content.querySelector('[data-slot="arrow"]');
    expect(arrow).toHaveAttribute("aria-hidden", "true");
    expect(arrow).toHaveAttribute("data-scope", "tooltip");
    expect(content).toHaveAccessibleName("Save the document");
  });

  it("follows a controlled open prop", async () => {
    const user = setup();
    const onOpenChange = vi.fn();
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen((current) => !current)}>
            Toggle
          </button>
          <Example
            open={open}
            onOpenChange={(next) => {
              onOpenChange(next);
              setOpen(next);
            }}
          />
        </>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole("button", { name: "Toggle" }));
    expect(tooltip()).not.toBeNull();
    focus(trigger());
    await user.keyboard("{Escape}");
    expect(tooltip()).toBeNull();
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it("requests an open from a controlled parent that keeps it closed", async () => {
    const user = setup();
    const onOpenChange = vi.fn();
    render(<Example open={false} openDelay={0} onOpenChange={onOpenChange} />);
    await user.hover(trigger());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(tooltip()).toBeNull();
  });

  it("keeps content mounted until its exit animation finishes", async () => {
    const user = setup();
    const exit = stubExitAnimation();
    render(<Example />);
    focus(trigger());
    const content = screen.getByRole("tooltip");

    await user.keyboard("{Escape}");
    expect(screen.getByRole("tooltip")).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
    expect(content.parentElement).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("data-state", "closed");
    expect(trigger()).not.toHaveAttribute("aria-describedby");

    exit.finish();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });
    expect(tooltip()).toBeNull();
    expect(document.querySelector('[data-slot="positioner"]')).toBeNull();
  });

  it("keeps content mounted while closed with forceMount", async () => {
    const user = setup();
    render(<Example forceMount />);
    const content = screen.getByRole("tooltip");
    expect(content).toHaveAttribute("data-state", "closed");
    expect(trigger()).not.toHaveAttribute("aria-describedby");

    focus(trigger());
    expect(content).toHaveAttribute("data-state", "open");
    expect(content).toHaveAttribute("data-instant");
    expect(trigger()).toHaveAttribute("aria-describedby", content.id);
    await user.keyboard("{Escape}");
    expect(screen.getByRole("tooltip")).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
    expect(trigger()).not.toHaveAttribute("aria-describedby");
  });

  it("merges render onto the trigger", async () => {
    const user = setup();
    render(
      <TooltipRoot openDelay={0}>
        <TooltipTrigger render={<a href="/docs" data-testid="custom" />}>Docs</TooltipTrigger>
        <TooltipPortal>
          <TooltipPositioner>
            <TooltipContent>Open the docs</TooltipContent>
          </TooltipPositioner>
        </TooltipPortal>
      </TooltipRoot>,
    );
    const custom = screen.getByTestId("custom");
    expect(custom.tagName).toBe("A");
    expect(custom).toHaveAttribute("data-slot", "trigger");
    expect(custom).not.toHaveAttribute("type");
    await user.hover(custom);
    expect(custom).toHaveAttribute("aria-describedby", screen.getByRole("tooltip").id);
  });

  it("omits native button attributes when the trigger is rendered as another element", () => {
    render(
      <TooltipRoot openDelay={0}>
        <TooltipTrigger render={<span tabIndex={0} data-testid="custom" />}>Docs</TooltipTrigger>
      </TooltipRoot>,
    );
    const custom = screen.getByTestId("custom");
    expect(custom.tagName).toBe("SPAN");
    expect(custom).not.toHaveAttribute("type");
    expect(custom).toHaveAttribute("data-slot", "trigger");
  });

  it("does not re-attach part refs when the tooltip re-renders", () => {
    const triggerRef = vi.fn();
    const contentRef = vi.fn();
    function Counter({ count }: { count: number }) {
      return (
        <TooltipRoot defaultOpen>
          <TooltipTrigger ref={triggerRef}>Save {count}</TooltipTrigger>
          <TooltipPortal>
            <TooltipPositioner>
              <TooltipContent ref={contentRef}>Save the document</TooltipContent>
            </TooltipPositioner>
          </TooltipPortal>
        </TooltipRoot>
      );
    }
    const { rerender } = render(<Counter count={0} />);
    rerender(<Counter count={1} />);
    rerender(<Counter count={2} />);

    expect(trigger("Save 2")).toBeInTheDocument();
    expect(triggerRef.mock.calls).toEqual([[trigger("Save 2")]]);
    expect(contentRef.mock.calls).toEqual([[screen.getByRole("tooltip")]]);
  });

  it("updates a part behind React.memo when a controlled prop changes", async () => {
    const user = setup();
    const MemoTrigger = memo(function MemoTrigger() {
      return <TooltipTrigger>Save</TooltipTrigger>;
    });
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen((current) => !current)}>
            External
          </button>
          <TooltipRoot open={open} onOpenChange={setOpen}>
            <MemoTrigger />
          </TooltipRoot>
        </>
      );
    }
    render(<Controlled />);
    expect(trigger()).toHaveAttribute("data-state", "closed");
    await user.click(screen.getByRole("button", { name: "External" }));
    expect(trigger()).toHaveAttribute("data-state", "open");
  });

  it("re-renders useTooltip consumers when the tooltip opens", async () => {
    const user = setup();
    function State() {
      return <span data-testid="state">{useTooltip().open ? "open" : "closed"}</span>;
    }
    render(
      <TooltipRoot openDelay={0}>
        <TooltipTrigger>Save</TooltipTrigger>
        <State />
      </TooltipRoot>,
    );
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    await user.hover(trigger());
    expect(screen.getByTestId("state")).toHaveTextContent("open");
  });

  it("leaves no timers after the tooltip unmounts", async () => {
    const user = setup();
    const { unmount } = render(<Example closeDelay={500} />);
    await user.hover(trigger());
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    unmount();
    await act(async () => {
      await Promise.resolve();
    });
    expect(vi.getTimerCount()).toBe(0);
  });

  describe("TooltipProvider", () => {
    function Toolbar(props: { provider?: Parameters<typeof TooltipProvider>[0]; first?: object }) {
      return (
        <TooltipProvider {...props.provider}>
          <Example label="Bold" text="Bold text" {...props.first} />
          <Example label="Italic" text="Italic text" />
        </TooltipProvider>
      );
    }

    it("uses the delays of the provider unless a tooltip sets its own", async () => {
      const user = setup();
      render(<Toolbar provider={{ openDelay: 100 }} first={{ openDelay: 400 }} />);
      await user.hover(trigger("Bold"));
      advance(399);
      expect(tooltip()).toBeNull();
      advance(1);
      expect(tooltip()).toHaveTextContent("Bold text");
      await moveAway(user);
      expect(tooltip()).toBeNull();

      advance(1000);
      await user.hover(trigger("Italic"));
      advance(99);
      expect(tooltip()).toBeNull();
      advance(1);
      expect(tooltip()).toHaveTextContent("Italic text");
    });

    it("uses the close delay of the provider", async () => {
      const user = setup();
      render(<Toolbar provider={{ openDelay: 0, closeDelay: 150 }} />);
      await user.hover(trigger("Bold"));
      expect(tooltip()).not.toBeNull();
      await moveAway(user);
      advance(149);
      expect(tooltip()).not.toBeNull();
      advance(1);
      expect(tooltip()).toBeNull();
    });

    it("opens the next tooltip at once within the skip window, and not after it", async () => {
      const user = setup();
      render(<Toolbar provider={{ openDelay: 500, skipDelay: 300 }} />);
      await user.hover(trigger("Bold"));
      advance(500);
      expect(tooltip()).toHaveTextContent("Bold text");

      await user.hover(trigger("Italic"));
      expect(screen.getByRole("tooltip")).toHaveTextContent("Italic text");
      expect(screen.getByRole("tooltip")).toHaveAttribute("data-state", "open");
      expect(screen.getByRole("tooltip")).toHaveAttribute("data-instant");

      await moveAway(user);
      expect(tooltip()).toBeNull();
      advance(300);
      await user.hover(trigger("Bold"));
      expect(tooltip()).toBeNull();
      advance(500);
      expect(tooltip()).toHaveTextContent("Bold text");
      expect(tooltip()).toHaveAttribute("data-state", "open");
      expect(tooltip()).not.toHaveAttribute("data-instant");
    });

    it("keeps one tooltip open at a time", async () => {
      const user = setup();
      render(<Toolbar provider={{ openDelay: 0 }} />);
      focus(trigger("Bold"));
      expect(screen.getAllByRole("tooltip")).toHaveLength(1);
      await user.hover(trigger("Italic"));
      expect(screen.getAllByRole("tooltip")).toHaveLength(1);
      expect(tooltip()).toHaveTextContent("Italic text");
      expect(trigger("Bold")).toHaveAttribute("data-state", "closed");
    });

    it("does not link tooltips outside the provider", async () => {
      const user = setup();
      render(
        <>
          <Example label="Bold" text="Bold text" openDelay={0} />
          <Example label="Italic" text="Italic text" openDelay={0} />
        </>,
      );
      focus(trigger("Bold"));
      await user.hover(trigger("Italic"));
      expect(screen.getAllByRole("tooltip")).toHaveLength(2);
    });
  });

  describe("on a disabled control", () => {
    it("cannot be reached by the keyboard on a disabled button", async () => {
      const user = setup();
      render(
        <TooltipRoot openDelay={0}>
          <TooltipTrigger disabled>Save</TooltipTrigger>
          <TooltipPortal>
            <TooltipPositioner>
              <TooltipContent>Nothing to save</TooltipContent>
            </TooltipPositioner>
          </TooltipPortal>
        </TooltipRoot>,
      );
      await user.tab();
      expect(trigger()).not.toHaveFocus();
      advance(2000);
      expect(tooltip()).toBeNull();
    });

    it("opens from a wrapper around a disabled button", async () => {
      const user = setup();
      render(
        <TooltipRoot openDelay={0}>
          <TooltipTrigger render={<span tabIndex={0} />}>
            <button type="button" disabled>
              Save
            </button>
          </TooltipTrigger>
          <TooltipPortal>
            <TooltipPositioner>
              <TooltipContent>Nothing to save</TooltipContent>
            </TooltipPositioner>
          </TooltipPortal>
        </TooltipRoot>,
      );
      const wrapper = document.querySelector('[data-slot="trigger"]') as HTMLElement;
      expect(wrapper.tagName).toBe("SPAN");
      await user.hover(wrapper);
      expect(tooltip()).toHaveTextContent("Nothing to save");
      expect(wrapper).toHaveAttribute("aria-describedby", screen.getByRole("tooltip").id);
    });

    it("opens from a button that stays focusable while disabled", async () => {
      const user = setup();
      render(
        <TooltipRoot openDelay={0}>
          <TooltipTrigger render={<ButtonRoot disabled focusableWhenDisabled />}>
            Save
          </TooltipTrigger>
          <TooltipPortal>
            <TooltipPositioner>
              <TooltipContent>Nothing to save</TooltipContent>
            </TooltipPositioner>
          </TooltipPortal>
        </TooltipRoot>,
      );
      await user.hover(trigger());
      expect(tooltip()).toHaveTextContent("Nothing to save");
      await moveAway(user);
      expect(tooltip()).toBeNull();
      await user.tab();
      expect(trigger()).toHaveFocus();
      expect(tooltip()).toHaveTextContent("Nothing to save");
    });
  });

  describe("inside a dialog", () => {
    function InDialog() {
      return (
        <DialogRoot>
          <DialogTrigger>Open dialog</DialogTrigger>
          <DialogPortal>
            <DialogContent>
              <DialogTitle>Settings</DialogTitle>
              <Example label="Info" text="More about settings" />
              <DialogClose>Close</DialogClose>
            </DialogContent>
          </DialogPortal>
        </DialogRoot>
      );
    }

    it("closes the tooltip on Escape before the dialog", async () => {
      const user = setup();
      render(<InDialog />);
      await user.click(screen.getByRole("button", { name: "Open dialog" }));
      expect(screen.getByRole("dialog")).toBeInTheDocument();

      focus(trigger("Info"));
      expect(tooltip()).toHaveTextContent("More about settings");

      await user.keyboard("{Escape}");
      expect(tooltip()).toBeNull();
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(trigger("Info")).toHaveFocus();

      await user.keyboard("{Escape}");
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("still lets the dialog see a press outside while the tooltip is open", async () => {
      const user = setup();
      render(<InDialog />);
      await user.click(screen.getByRole("button", { name: "Open dialog" }));
      focus(trigger("Info"));
      expect(tooltip()).not.toBeNull();
      await user.click(document.body);
      expect(tooltip()).toBeNull();
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });
});

describe("Tooltip accessibility", () => {
  // axe waits on timers, so this suite runs on the real clock.
  it("has no axe violations open and closed", async () => {
    const user = userEvent.setup();
    const { container } = render(<Example withArrow />);
    await expectNoAxeViolations(container);
    await user.tab();
    expect(tooltip()).not.toBeNull();
    await expectNoAxeViolations(document.body);
  });
});
