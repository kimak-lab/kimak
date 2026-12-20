import { render, screen } from "@testing-library/svelte";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import type { TooltipService } from "@kimak/core";
import { tooltipSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { tick } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AsExample from "./__fixtures__/as-example.svelte";
import ControlledExample from "./__fixtures__/controlled-example.svelte";
import DialogExample from "./__fixtures__/dialog-example.svelte";
import DisabledExample from "./__fixtures__/disabled-example.svelte";
import EffectExample from "./__fixtures__/effect-example.svelte";
import Example from "./__fixtures__/example.svelte";
import OpenerExample from "./__fixtures__/opener-example.svelte";
import KeptClosedExample from "./__fixtures__/kept-closed-example.svelte";
import Orphan from "./__fixtures__/orphan.svelte";
import PairExample from "./__fixtures__/pair-example.svelte";
import RefExample from "./__fixtures__/ref-example.svelte";
import StateExample from "./__fixtures__/state-example.svelte";
import ToolbarExample from "./__fixtures__/toolbar-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";
import UnboundExample from "./__fixtures__/unbound-example.svelte";
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipPortal,
  TooltipPositioner,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from "./index.js";

const trigger = (name = "Save") => screen.getByRole("button", { name });
const tooltip = () => screen.queryByRole("tooltip");

/**
 * Lets Svelte flush what a change caused. The part ids core learns from refs (`aria-describedby`)
 * arrive one update after the part mounts, and `trackTooltip` starts a tick after the positioner
 * does, so one tick is not always enough. Microtasks only: it works under fake timers.
 */
async function settle() {
  for (let round = 0; round < 3; round += 1) {
    await tick();
    await Promise.resolve();
  }
}

/** Focuses an element the way a keyboard user arrives on it. */
async function focus(element: HTMLElement) {
  element.focus();
  await settle();
}

async function blur(element: HTMLElement) {
  element.blur();
  await settle();
}

/** Runs the fake timers, then lets Svelte render what they caused. */
async function advance(ms: number) {
  vi.advanceTimersByTime(ms);
  await settle();
}

/**
 * Moves the pointer off whatever it rests on and away from the page's tooltips, in two steps like
 * a real pointer: `pointerleave` carries the first position outside, and the move that follows
 * leaves the safe area the tooltip keeps for a pointer on its way to the content. jsdom rects are
 * all zeros, so a path without coordinates would sit inside that area forever.
 */
async function moveAway(user: UserEvent) {
  await user.pointer({ target: document.body, coords: { clientX: 300, clientY: 300 } });
  await user.pointer({ target: document.body, coords: { clientX: 900, clientY: 900 } });
  await settle();
}

/** A user whose waits advance the fake timers, so the delays run on a clock the test controls. */
function setup() {
  return userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
}

/**
 * Simulates a CSS exit animation: while it runs, `getAnimations` on a closing presence node
 * (or an ancestor of one) reports it, the way a `[data-state="closed"]` keyframe would.
 */
function stubExitAnimation() {
  let settleAnimation = () => {};
  const animation = {
    playState: "running" as AnimationPlayState,
    effect: {
      getTiming: () => ({ iterations: 1 }),
      getComputedTiming: () => ({ endTime: 150 }),
    },
    finished: new Promise<void>((resolve) => {
      settleAnimation = resolve;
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
      settleAnimation();
    },
  };
}

describe("Tooltip", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    delete (Element.prototype as Partial<Element>).getAnimations;
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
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
    expect(() => render(Orphan)).toThrow("[kimak] Tooltip parts must be wrapped in TooltipRoot");
  });

  it("does not mount content while closed", () => {
    render(Example);
    expect(trigger()).toHaveAttribute("data-scope", "tooltip");
    expect(trigger()).toHaveAttribute("data-slot", "trigger");
    expect(trigger()).toHaveAttribute("data-state", "closed");
    expect(trigger()).not.toHaveAttribute("aria-describedby");
    expect(tooltip()).toBeNull();
  });

  it.each(tooltipSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = setup();
    render(Example);

    await focus(trigger());
    expect(tooltip()).not.toBeNull();

    await press(user, binding);
    await settle();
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
    render(Example);
    await user.hover(trigger());
    expect(tooltip()).toBeNull();
    await advance(699);
    expect(tooltip()).toBeNull();
    await advance(1);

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
    // Svelte portal host is a `display: contents` wrapper appended to body.
    expect(content.parentElement?.parentElement?.parentElement).toBe(document.body);
  });

  it("cancels the open when the pointer leaves before the delay", async () => {
    const user = setup();
    render(Example);
    await user.hover(trigger());
    await advance(400);
    await moveAway(user);
    await advance(2000);
    expect(tooltip()).toBeNull();
  });

  it("closes after the close delay", async () => {
    const user = setup();
    render(Example, { openDelay: 0, closeDelay: 200 });
    await user.hover(trigger());
    await settle();
    expect(tooltip()).not.toBeNull();
    await moveAway(user);
    await advance(199);
    expect(tooltip()).not.toBeNull();
    await advance(1);
    expect(tooltip()).toBeNull();
  });

  it("opens at once on keyboard focus and marks the opening instant", async () => {
    const user = setup();
    render(Example);
    await user.tab();
    await settle();
    expect(trigger()).toHaveFocus();
    expect(screen.getByRole("tooltip")).toHaveAttribute("data-state", "open");
    expect(screen.getByRole("tooltip")).toHaveAttribute("data-instant");
    expect(trigger()).toHaveAttribute("data-state", "open");
  });

  it("does not open on focus that follows a pointer press", async () => {
    const user = setup();
    render(Example);
    await user.click(trigger());
    expect(trigger()).toHaveFocus();
    await advance(2000);
    expect(tooltip()).toBeNull();
  });

  it("does not open on hover for a touch pointer", async () => {
    const user = setup();
    render(Example, { openDelay: 0 });
    await user.pointer({ keys: "[TouchA]", target: trigger() });
    await advance(2000);
    expect(tooltip()).toBeNull();
  });

  it("closes when the trigger is pressed, and stays open with closeOnPointerDown false", async () => {
    const user = setup();
    const view = render(Example, { openDelay: 0 });
    await user.hover(trigger());
    await settle();
    expect(tooltip()).not.toBeNull();
    await user.click(trigger());
    await settle();
    expect(tooltip()).toBeNull();

    await view.rerender({ openDelay: 0, closeOnPointerDown: false });
    await moveAway(user);
    await user.hover(trigger());
    await settle();
    expect(tooltip()).not.toBeNull();
    await user.click(trigger());
    await settle();
    expect(tooltip()).not.toBeNull();
  });

  it("closes on Escape without moving focus", async () => {
    const user = setup();
    render(Example);
    await focus(trigger());
    await user.keyboard("{Escape}");
    await settle();
    expect(tooltip()).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("stays open on Escape when closeOnEscape is false", async () => {
    const user = setup();
    render(Example, { closeOnEscape: false });
    await focus(trigger());
    await user.keyboard("{Escape}");
    await settle();
    expect(tooltip()).not.toBeNull();
  });

  it("closes on blur and on a press outside", async () => {
    const user = setup();
    render(Example, { openDelay: 0 });
    await user.hover(trigger());
    await settle();
    expect(tooltip()).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "Outside" }));
    await settle();
    expect(tooltip()).toBeNull();

    await focus(trigger());
    expect(tooltip()).not.toBeNull();
    await blur(trigger());
    expect(tooltip()).toBeNull();
  });

  it("stays open while the pointer moves from the trigger onto the content", async () => {
    const user = setup();
    render(Example, { openDelay: 0 });
    await user.hover(trigger());
    await settle();
    const content = screen.getByRole("tooltip");
    await user.hover(content);
    await advance(2000);
    expect(tooltip()).toBe(content);
    await moveAway(user);
    await user.pointer({ target: screen.getByRole("button", { name: "Outside" }) });
    await settle();
    expect(tooltip()).toBeNull();
  });

  it("does not open while disabled and closes when it becomes disabled", async () => {
    const user = setup();
    const view = render(Example, { openDelay: 0, disabled: true });
    await user.hover(trigger());
    await focus(trigger());
    await advance(2000);
    expect(tooltip()).toBeNull();

    await view.rerender({ openDelay: 0, disabled: false });
    await blur(trigger());
    await moveAway(user);
    await user.hover(trigger());
    await settle();
    expect(tooltip()).not.toBeNull();
    await view.rerender({ openDelay: 0, disabled: true });
    await settle();
    expect(tooltip()).toBeNull();
    await view.rerender({ openDelay: 0, disabled: false });
    await settle();
    expect(tooltip()).toBeNull();
  });

  it("reports data-side and data-align on the positioner, content, and arrow", async () => {
    const user = setup();
    render(Example, { openDelay: 0, withArrow: true, side: "bottom", align: "start" });
    await user.hover(trigger());
    await settle();
    const content = screen.getByRole("tooltip");
    const arrow = content.querySelector('[data-slot="arrow"]');
    for (const part of [content, content.parentElement, arrow]) {
      expect(part).toHaveAttribute("data-side", "bottom");
      expect(part).toHaveAttribute("data-align", "start");
    }
  });

  it("renders a decorative arrow inside the content", async () => {
    const user = setup();
    render(Example, { openDelay: 0, withArrow: true });
    await user.hover(trigger());
    await settle();
    const content = screen.getByRole("tooltip");
    const arrow = content.querySelector('[data-slot="arrow"]');
    expect(arrow).toHaveAttribute("aria-hidden", "true");
    expect(arrow).toHaveAttribute("data-scope", "tooltip");
    expect(content).toHaveAccessibleName("Save the document");
  });

  it("follows a controlled bind:open", async () => {
    const user = setup();
    const onOpenChange = vi.fn();
    render(ControlledExample, { onOpenChange });
    await user.click(screen.getByRole("button", { name: "Toggle" }));
    await settle();
    expect(screen.getByTestId("state")).toHaveTextContent("open");
    expect(tooltip()).not.toBeNull();
    await focus(trigger());
    await user.keyboard("{Escape}");
    await settle();
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    expect(tooltip()).toBeNull();
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it("updates a bind:open variable that starts undefined", async () => {
    const user = setup();
    render(UnboundExample);
    expect(screen.getByTestId("state")).toHaveTextContent("undefined");
    await user.hover(trigger());
    await settle();
    expect(screen.getByTestId("state")).toHaveTextContent("true");
    expect(tooltip()).not.toBeNull();
    await user.keyboard("{Escape}");
    await settle();
    expect(screen.getByTestId("state")).toHaveTextContent("false");
    expect(tooltip()).toBeNull();
  });

  it("requests an open from a controlled parent that keeps it closed", async () => {
    const user = setup();
    const onOpenChange = vi.fn();
    render(KeptClosedExample, { onOpenChange });
    await user.hover(trigger());
    await settle();
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(tooltip()).toBeNull();
  });

  it("keeps content mounted until its exit animation finishes", async () => {
    const user = setup();
    const exit = stubExitAnimation();
    render(Example);
    await focus(trigger());
    const content = screen.getByRole("tooltip");

    await user.keyboard("{Escape}");
    await settle();
    expect(screen.getByRole("tooltip")).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
    expect(content.parentElement).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("data-state", "closed");
    expect(trigger()).not.toHaveAttribute("aria-describedby");

    exit.finish();
    await vi.advanceTimersByTimeAsync(100);
    await settle();
    expect(tooltip()).toBeNull();
    expect(document.querySelector('[data-slot="positioner"]')).toBeNull();
  });

  it("keeps content mounted while closed with forceMount", async () => {
    const user = setup();
    render(Example, { forceMount: true });
    await settle();
    const content = screen.getByRole("tooltip");
    expect(content).toHaveAttribute("data-state", "closed");
    expect(trigger()).not.toHaveAttribute("aria-describedby");

    await focus(trigger());
    expect(content).toHaveAttribute("data-state", "open");
    expect(content).toHaveAttribute("data-instant");
    expect(trigger()).toHaveAttribute("aria-describedby", content.id);
    await user.keyboard("{Escape}");
    await settle();
    expect(screen.getByRole("tooltip")).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
    expect(trigger()).not.toHaveAttribute("aria-describedby");
  });

  it("renders the trigger as another tag through as", async () => {
    const user = setup();
    render(AsExample);
    const custom = screen.getByTestId("custom");
    expect(custom.tagName).toBe("A");
    expect(custom).toHaveAttribute("data-slot", "trigger");
    // `connect()` emits `type="button"`, which does not belong on a link.
    expect(custom).not.toHaveAttribute("type");
    await user.hover(custom);
    await settle();
    expect(custom).toHaveAttribute("aria-describedby", screen.getByRole("tooltip").id);
  });

  it("starts its effects after mount when it is open from the start", async () => {
    const user = setup();
    render(Example, { defaultOpen: true });
    await settle();

    // The positioner was measured and the tooltip joined the Escape stack: both need the part
    // refs, which exist only once the parts have mounted.
    expect(screen.getByRole("tooltip").parentElement?.style.transform).toContain("translate3d");
    await user.keyboard("{Escape}");
    await settle();
    expect(tooltip()).toBeNull();
  });

  it("gives each root its own id from $props.id()", () => {
    render(TwinExample);
    const first = screen.getByRole("button", { name: "First" });
    const second = screen.getByRole("button", { name: "Second" });
    expect(first.id).toMatch(/^kimak-.+:trigger$/);
    expect(first.id).not.toBe(second.id);
  });

  describe("refs", () => {
    /** Records every node the machine stores for the trigger. */
    function recordTriggerRefs() {
      const writes: Array<HTMLElement | null> = [];
      let service: TooltipService | undefined;
      const onService = (next: TooltipService) => {
        service = next;
        let value: HTMLElement | null = null;
        Object.defineProperty(next.refs, "trigger", {
          configurable: true,
          enumerable: true,
          get: () => value,
          set: (node: HTMLElement | null) => {
            writes.push(node);
            value = node;
          },
        });
      };
      return { writes, onService, refs: () => service!.refs };
    }

    it("stores the part's node in service.refs on mount and clears it on unmount", async () => {
      const recorder = recordTriggerRefs();
      const view = render(RefExample, { onService: recorder.onService });
      expect(recorder.refs().trigger).toBe(trigger());

      await view.rerender({ showTrigger: false, onService: recorder.onService });
      await settle();
      // The kernel forgets a part a microtask after its node leaves the DOM.
      expect(recorder.refs().trigger ?? null).toBeNull();
    });

    it("does not re-run the ref attachment when unrelated props change", async () => {
      const user = setup();
      const consumerRef = vi.fn();
      const recorder = recordTriggerRefs();
      const view = render(RefExample, {
        onService: recorder.onService,
        onTriggerRef: consumerRef,
        triggerClass: "a",
      });
      expect(recorder.writes).toEqual([trigger()]);
      expect(consumerRef).toHaveBeenCalledTimes(1);

      await view.rerender({
        onService: recorder.onService,
        onTriggerRef: consumerRef,
        triggerClass: "b",
      });
      expect(trigger()).toHaveClass("b");
      await user.hover(trigger());
      await focus(trigger());
      expect(trigger()).toHaveAttribute("data-state", "open");

      expect(recorder.writes).toEqual([trigger()]);
      expect(consumerRef).toHaveBeenCalledTimes(1);
    });

    it("passes the node to a consumer ref next to the part's ref", async () => {
      const consumerRef = vi.fn();
      const recorder = recordTriggerRefs();
      const view = render(RefExample, { onService: recorder.onService, onTriggerRef: consumerRef });
      const node = trigger();
      expect(consumerRef).toHaveBeenLastCalledWith(node);
      expect(recorder.refs().trigger).toBe(node);

      await view.rerender({ showTrigger: false, onService: recorder.onService });
      expect(consumerRef).toHaveBeenLastCalledWith(null);
    });
  });

  it("re-renders useTooltip consumers when the tooltip opens", async () => {
    const user = setup();
    render(StateExample);
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    await user.hover(trigger());
    await settle();
    expect(screen.getByTestId("state")).toHaveTextContent("open");
  });

  it("does not make an effect that fires its handlers depend on the tooltip", async () => {
    const user = setup();
    const onRun = vi.fn();
    // A handler can run inside another component's effect (a dialog that moves focus onto the
    // trigger). Reading the snapshot there must not subscribe that effect to the tooltip, or the
    // effect would restart every time the tooltip changes.
    render(EffectExample, { onRun });
    await settle();
    expect(tooltip()).not.toBeNull();
    expect(onRun).toHaveBeenCalledTimes(1);

    await user.keyboard("{Escape}");
    await settle();
    expect(tooltip()).toBeNull();
    expect(onRun).toHaveBeenCalledTimes(1);
  });

  it("does not make an effect that sends events to the tooltip depend on it", async () => {
    const user = setup();
    const onRun = vi.fn();
    // The machine tells its subscribers while the sender's effect runs: the hover controller
    // reads the snapshot there. That read must not subscribe the effect to the tooltip.
    render(OpenerExample, { onRun });
    await settle();
    expect(tooltip()).not.toBeNull();
    expect(onRun).toHaveBeenCalledTimes(1);

    await focus(trigger());
    await user.keyboard("{Escape}");
    await settle();
    expect(tooltip()).toBeNull();
    expect(onRun).toHaveBeenCalledTimes(1);
  });

  it("leaves no timers after the tooltip unmounts", async () => {
    const user = setup();
    const view = render(Example, { closeDelay: 500 });
    await user.hover(trigger());
    await settle();
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    view.unmount();
    // The ref callback reports the trigger gone in a microtask.
    await settle();
    expect(vi.getTimerCount()).toBe(0);
  });

  describe("TooltipProvider", () => {
    it("renders no element of its own", () => {
      render(ToolbarExample);
      expect(trigger("Bold").parentElement).toBe(trigger("Italic").parentElement);
    });

    it("uses the delays of the provider unless a tooltip sets its own", async () => {
      const user = setup();
      render(ToolbarExample, { provider: { openDelay: 100 }, first: { openDelay: 400 } });
      await user.hover(trigger("Bold"));
      await advance(399);
      expect(tooltip()).toBeNull();
      await advance(1);
      expect(tooltip()).toHaveTextContent("Bold text");
      await moveAway(user);
      expect(tooltip()).toBeNull();

      await advance(1000);
      await user.hover(trigger("Italic"));
      await advance(99);
      expect(tooltip()).toBeNull();
      await advance(1);
      expect(tooltip()).toHaveTextContent("Italic text");
    });

    it("uses the close delay of the provider", async () => {
      const user = setup();
      render(ToolbarExample, { provider: { openDelay: 0, closeDelay: 150 } });
      await user.hover(trigger("Bold"));
      await settle();
      expect(tooltip()).not.toBeNull();
      await moveAway(user);
      await advance(149);
      expect(tooltip()).not.toBeNull();
      await advance(1);
      expect(tooltip()).toBeNull();
    });

    it("opens the next tooltip at once within the skip window, and not after it", async () => {
      const user = setup();
      render(ToolbarExample, { provider: { openDelay: 500, skipDelay: 300 } });
      await user.hover(trigger("Bold"));
      await advance(500);
      expect(tooltip()).toHaveTextContent("Bold text");

      await user.hover(trigger("Italic"));
      await settle();
      expect(screen.getByRole("tooltip")).toHaveTextContent("Italic text");
      expect(screen.getByRole("tooltip")).toHaveAttribute("data-state", "open");
      expect(screen.getByRole("tooltip")).toHaveAttribute("data-instant");

      await moveAway(user);
      expect(tooltip()).toBeNull();
      await advance(300);
      await user.hover(trigger("Bold"));
      await settle();
      expect(tooltip()).toBeNull();
      await advance(500);
      expect(tooltip()).toHaveTextContent("Bold text");
      expect(tooltip()).toHaveAttribute("data-state", "open");
      expect(tooltip()).not.toHaveAttribute("data-instant");
    });

    it("follows a change of the provider's delays", async () => {
      const user = setup();
      const view = render(ToolbarExample, { provider: { openDelay: 1000 } });
      await view.rerender({ provider: { openDelay: 100 } });
      await settle();
      await user.hover(trigger("Bold"));
      await advance(99);
      expect(tooltip()).toBeNull();
      await advance(1);
      expect(tooltip()).toHaveTextContent("Bold text");
    });

    it("keeps one tooltip open at a time", async () => {
      const user = setup();
      render(ToolbarExample, { provider: { openDelay: 0 } });
      await focus(trigger("Bold"));
      expect(screen.getAllByRole("tooltip")).toHaveLength(1);
      await user.hover(trigger("Italic"));
      await settle();
      expect(screen.getAllByRole("tooltip")).toHaveLength(1);
      expect(tooltip()).toHaveTextContent("Italic text");
      expect(trigger("Bold")).toHaveAttribute("data-state", "closed");
    });

    it("does not link tooltips outside the provider", async () => {
      const user = setup();
      render(PairExample);
      await focus(trigger("Bold"));
      await user.hover(trigger("Italic"));
      await settle();
      expect(screen.getAllByRole("tooltip")).toHaveLength(2);
    });
  });

  // React puts the trigger on a wrapper and relies on `focus` bubbling from the control inside.
  // In Svelte `onfocus` does not bubble, and a disabled button never takes focus anyway: the
  // wrapper is the focusable trigger, so the test reaches it with the keyboard as well.
  describe("on a disabled control", () => {
    it("cannot be reached by the keyboard on a disabled button", async () => {
      const user = setup();
      render(DisabledExample, { variant: "button" });
      await user.tab();
      await settle();
      expect(trigger()).not.toHaveFocus();
      await advance(2000);
      expect(tooltip()).toBeNull();
    });

    it("opens from a wrapper around a disabled button", async () => {
      const user = setup();
      render(DisabledExample, { variant: "wrapper" });
      const wrapper = document.querySelector<HTMLElement>('[data-slot="trigger"]') as HTMLElement;
      expect(wrapper.tagName).toBe("SPAN");
      await user.hover(wrapper);
      await settle();
      expect(tooltip()).toHaveTextContent("Nothing to save");
      expect(wrapper).toHaveAttribute("aria-describedby", screen.getByRole("tooltip").id);

      await moveAway(user);
      expect(tooltip()).toBeNull();
      await user.tab();
      await settle();
      expect(wrapper).toHaveFocus();
      expect(tooltip()).toHaveTextContent("Nothing to save");
    });

    // React composes the trigger onto a `ButtonRoot` with `focusableWhenDisabled`. A Svelte part
    // takes a tag name in `as`, not a component, so the trigger itself is the button that stays
    // focusable: `aria-disabled` instead of the native `disabled`.
    it("opens from a button that stays focusable while disabled", async () => {
      const user = setup();
      render(DisabledExample, { variant: "aria-disabled" });
      await user.hover(trigger());
      await settle();
      expect(tooltip()).toHaveTextContent("Nothing to save");
      await moveAway(user);
      expect(tooltip()).toBeNull();
      await user.tab();
      await settle();
      expect(trigger()).toHaveFocus();
      expect(tooltip()).toHaveTextContent("Nothing to save");
    });
  });

  describe("inside a dialog", () => {
    const dialog = () => screen.queryByRole("dialog");

    it("closes the tooltip on Escape before the dialog", async () => {
      const user = setup();
      render(DialogExample);
      await user.click(screen.getByRole("button", { name: "Open dialog" }));
      await settle();
      expect(dialog()).toBeInTheDocument();

      await focus(trigger("Info"));
      expect(tooltip()).toHaveTextContent("More about settings");

      await user.keyboard("{Escape}");
      await settle();
      expect(tooltip()).toBeNull();
      expect(dialog()).toBeInTheDocument();
      expect(trigger("Info")).toHaveFocus();

      await user.keyboard("{Escape}");
      await settle();
      expect(dialog()).toBeNull();
    });

    it("still lets the dialog see a press outside while the tooltip is open", async () => {
      const user = setup();
      render(DialogExample);
      await user.click(screen.getByRole("button", { name: "Open dialog" }));
      await settle();
      await focus(trigger("Info"));
      expect(tooltip()).not.toBeNull();
      await user.click(document.body);
      await settle();
      expect(tooltip()).toBeNull();
      expect(dialog()).toBeNull();
    });
  });
});

describe("Tooltip accessibility", () => {
  // axe waits on timers, so this suite runs on the real clock.
  it("has no axe violations open and closed", async () => {
    const user = userEvent.setup();
    const { container } = render(Example, { withArrow: true });
    await expectNoAxeViolations(container);
    await user.tab();
    await settle();
    expect(tooltip()).not.toBeNull();
    await expectNoAxeViolations(document.body);
  });
});
