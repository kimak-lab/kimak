import { render, screen } from "@testing-library/svelte";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { hoverCardSpec } from "@kimak/spec";
import type { HoverCardService } from "@kimak/core";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { tick } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AsExample from "./__fixtures__/as-example.svelte";
import ControlledExample from "./__fixtures__/controlled-example.svelte";
import DialogExample from "./__fixtures__/dialog-example.svelte";
import EffectExample from "./__fixtures__/effect-example.svelte";
import Example from "./__fixtures__/example.svelte";
import KeptClosedExample from "./__fixtures__/kept-closed-example.svelte";
import OpenerExample from "./__fixtures__/opener-example.svelte";
import Orphan from "./__fixtures__/orphan.svelte";
import RefExample from "./__fixtures__/ref-example.svelte";
import StateExample from "./__fixtures__/state-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";
import UnboundExample from "./__fixtures__/unbound-example.svelte";
import {
  HoverCard,
  HoverCardArrow,
  HoverCardContent,
  HoverCardPortal,
  HoverCardPositioner,
  HoverCardRoot,
  HoverCardTrigger,
} from "./index.js";

const trigger = (name = "Profile") => screen.getByRole("link", { name });
const card = () =>
  document.querySelector<HTMLElement>('[data-scope="hover-card"][data-slot="content"]');
const outside = () => screen.getByRole("button", { name: "Outside" });

/**
 * Lets Svelte flush what a change caused. The part ids core learns from refs arrive one update
 * after the part mounts, and `trackHoverCard` starts a tick after the positioner does, so one
 * tick is not always enough. Microtasks only: it works under fake timers.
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
 * Moves the pointer off whatever it rests on and away from the page's cards, in two steps like
 * a real pointer: `pointerleave` carries the first position outside, and the move that follows
 * leaves the safe area the card keeps for a pointer on its way to the content. jsdom rects are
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

describe("HoverCard", () => {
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
    expect(HoverCard).toEqual({
      Root: HoverCardRoot,
      Trigger: HoverCardTrigger,
      Portal: HoverCardPortal,
      Positioner: HoverCardPositioner,
      Content: HoverCardContent,
      Arrow: HoverCardArrow,
    });
  });

  it("throws when a part is used outside its root", () => {
    expect(() => render(Orphan)).toThrow(
      "[kimak] HoverCard parts must be wrapped in HoverCardRoot",
    );
  });

  it("does not mount content while closed", () => {
    render(Example);
    expect(trigger()).toHaveAttribute("data-scope", "hover-card");
    expect(trigger()).toHaveAttribute("data-slot", "trigger");
    expect(trigger()).toHaveAttribute("data-state", "closed");
    expect(card()).toBeNull();
  });

  it.each(hoverCardSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = setup();
    render(Example);

    await focus(trigger());
    await advance(700);
    expect(card()).not.toBeNull();

    await press(user, binding);
    await settle();
    switch (binding.code) {
      case "Escape": {
        expect(card()).toBeNull();
        expect(trigger()).toHaveFocus();
        return;
      }
      case "Tab": {
        // The card closes once focus is in neither the trigger nor the card, after the close delay.
        await advance(300);
        expect(card()).toBeNull();
        expect(trigger()).not.toHaveFocus();
        expect(document.activeElement).toBe(
          "shift" in binding && binding.shift ? document.body : outside(),
        );
        return;
      }
      default: {
        const exhaustive: never = binding;
        throw new Error(`Unhandled binding ${String(exhaustive)}`);
      }
    }
  });

  it("opens after the open delay on hover and adds no aria to the trigger or the content", async () => {
    const user = setup();
    render(Example);
    await user.hover(trigger());
    expect(card()).toBeNull();
    await advance(699);
    expect(card()).toBeNull();
    await advance(1);

    const content = card() as HTMLElement;
    expect(content).toHaveTextContent("Ada Lovelace, mathematician");
    expect(content).toHaveAttribute("data-state", "open");
    expect(content).not.toHaveAttribute("role");
    expect(content).not.toHaveAttribute("tabindex");
    expect(trigger()).toHaveAttribute("data-state", "open");
    expect(
      trigger()
        .getAttributeNames()
        .filter((name) => name.startsWith("aria-")),
    ).toEqual([]);
    expect(trigger()).toHaveAccessibleName("Profile");
    expect(trigger()).toHaveAccessibleDescription("");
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
    expect(card()).toBeNull();
  });

  it("closes after the close delay", async () => {
    const user = setup();
    render(Example, { openDelay: 0, closeDelay: 200 });
    await user.hover(trigger());
    await settle();
    expect(card()).not.toBeNull();
    await moveAway(user);
    await advance(199);
    expect(card()).not.toBeNull();
    await advance(1);
    expect(card()).toBeNull();
  });

  it("closes after 300 ms when closeDelay is not set", async () => {
    const user = setup();
    render(Example, { openDelay: 0 });
    await user.hover(trigger());
    await settle();
    await moveAway(user);
    await advance(299);
    expect(card()).not.toBeNull();
    await advance(1);
    expect(card()).toBeNull();
  });

  it("opens on keyboard focus after the open delay", async () => {
    const user = setup();
    render(Example);
    await user.tab();
    await settle();
    expect(trigger()).toHaveFocus();
    expect(card()).toBeNull();
    await advance(699);
    expect(card()).toBeNull();
    await advance(1);
    expect(card()).toHaveAttribute("data-state", "open");
    expect(trigger()).toHaveAttribute("data-state", "open");
    expect(trigger()).toHaveFocus();
  });

  it("does not open on focus that follows a pointer press", async () => {
    const user = setup();
    render(Example);
    await user.click(trigger());
    expect(trigger()).toHaveFocus();
    await advance(2000);
    expect(card()).toBeNull();
  });

  it("does not open on hover for a touch pointer", async () => {
    const user = setup();
    render(Example, { openDelay: 0 });
    await user.pointer({ keys: "[TouchA]", target: trigger() });
    await advance(2000);
    expect(card()).toBeNull();
  });

  it("stays open when the trigger is pressed", async () => {
    const user = setup();
    render(Example, { openDelay: 0 });
    await user.hover(trigger());
    await settle();
    expect(card()).not.toBeNull();
    await user.click(trigger());
    await advance(2000);
    expect(card()).not.toBeNull();
  });

  it("closes on Escape without moving focus", async () => {
    const user = setup();
    render(Example, { openDelay: 0 });
    await focus(trigger());
    expect(card()).not.toBeNull();
    await user.keyboard("{Escape}");
    await settle();
    expect(card()).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("stays open on Escape when closeOnEscape is false", async () => {
    const user = setup();
    render(Example, { openDelay: 0, closeOnEscape: false });
    await focus(trigger());
    await user.keyboard("{Escape}");
    await settle();
    expect(card()).not.toBeNull();
  });

  it("closes on a press outside", async () => {
    const user = setup();
    render(Example, { openDelay: 0 });
    await user.hover(trigger());
    await settle();
    expect(card()).not.toBeNull();
    await user.click(outside());
    await settle();
    expect(card()).toBeNull();
  });

  it("closes after the close delay once focus leaves the trigger and the pointer is away", async () => {
    const user = setup();
    render(Example, { openDelay: 0 });
    await focus(trigger());
    expect(card()).not.toBeNull();
    await user.tab();
    await settle();
    expect(outside()).toHaveFocus();
    await advance(299);
    expect(card()).not.toBeNull();
    await advance(1);
    expect(card()).toBeNull();
  });

  it("stays open while the pointer moves from the trigger onto the content", async () => {
    const user = setup();
    render(Example, { openDelay: 0 });
    await user.hover(trigger());
    await settle();
    const content = card() as HTMLElement;
    await user.hover(content);
    await advance(2000);
    expect(card()).toBe(content);
    await moveAway(user);
    await advance(300);
    expect(card()).toBeNull();
  });

  it("stays open while focus is on the trigger after the pointer left", async () => {
    const user = setup();
    render(Example, { openDelay: 0 });
    await focus(trigger());
    await user.hover(trigger());
    await moveAway(user);
    await advance(2000);
    expect(card()).not.toBeNull();
  });

  describe("with interactive content", () => {
    it("lets a link inside the content be focused and clicked without the card closing first", async () => {
      const user = setup();
      const onLinkClick = vi.fn();
      render(Example, { openDelay: 0, onLinkClick });
      await user.hover(trigger());
      await settle();
      const link = screen.getByRole("link", { name: "Full profile" });
      await user.hover(link);
      await user.click(link);
      await settle();
      expect(onLinkClick).toHaveBeenCalledTimes(1);
      expect(link).toHaveFocus();
      expect(card()).not.toBeNull();

      // The pointer leaves, but focus is in the card: it stays until focus leaves too.
      await moveAway(user);
      await advance(2000);
      expect(card()).not.toBeNull();
      await focus(outside());
      await advance(300);
      expect(card()).toBeNull();
    });

    it("stays open while focus moves from the trigger into the content", async () => {
      render(Example, { openDelay: 0 });
      await focus(trigger());
      await focus(screen.getByRole("link", { name: "Full profile" }));
      await advance(2000);
      expect(card()).not.toBeNull();
      expect(screen.getByRole("link", { name: "Full profile" })).toHaveFocus();
    });

    it("leaves the text of the content selectable and open while a selection is dragged out", async () => {
      const user = setup();
      render(Example, { openDelay: 0 });
      await user.hover(trigger());
      await settle();
      const text = screen.getByText("Ada Lovelace, mathematician");
      await user.hover(text);
      await user.pointer({ keys: "[MouseLeft>]", target: text });
      await moveAway(user);
      await advance(2000);
      expect(card()).not.toBeNull();
      await user.pointer({ keys: "[/MouseLeft]", target: document.body });
      await advance(300);
      expect(card()).toBeNull();
    });
  });

  it("does not open while disabled and closes when it becomes disabled", async () => {
    const user = setup();
    const view = render(Example, { openDelay: 0, disabled: true });
    await user.hover(trigger());
    await focus(trigger());
    await advance(2000);
    expect(card()).toBeNull();

    await view.rerender({ openDelay: 0, disabled: false });
    await blur(trigger());
    await moveAway(user);
    await user.hover(trigger());
    await settle();
    expect(card()).not.toBeNull();
    await view.rerender({ openDelay: 0, disabled: true });
    await settle();
    expect(card()).toBeNull();
    await view.rerender({ openDelay: 0, disabled: false });
    await settle();
    expect(card()).toBeNull();
  });

  it("reports data-side and data-align on the positioner, content, and arrow", async () => {
    const user = setup();
    render(Example, { openDelay: 0, withArrow: true, side: "right", align: "start" });
    await user.hover(trigger());
    await settle();
    const content = card() as HTMLElement;
    const arrow = content.querySelector('[data-slot="arrow"]');
    for (const part of [content, content.parentElement, arrow]) {
      expect(part).toHaveAttribute("data-side", "right");
      expect(part).toHaveAttribute("data-align", "start");
    }
  });

  it("renders a decorative arrow inside the content", async () => {
    const user = setup();
    render(Example, { openDelay: 0, withArrow: true });
    await user.hover(trigger());
    await settle();
    const arrow = (card() as HTMLElement).querySelector('[data-slot="arrow"]');
    expect(arrow).toHaveAttribute("aria-hidden", "true");
    expect(arrow).toHaveAttribute("data-scope", "hover-card");
  });

  it("follows a controlled open prop", async () => {
    const user = setup();
    const onOpenChange = vi.fn();
    render(ControlledExample, { onOpenChange });
    await user.click(screen.getByRole("button", { name: "Toggle" }));
    await settle();
    expect(screen.getByTestId("state")).toHaveTextContent("open");
    expect(card()).not.toBeNull();
    await focus(trigger());
    await user.keyboard("{Escape}");
    await settle();
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    expect(card()).toBeNull();
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it("updates a bind:open variable that starts undefined", async () => {
    const user = setup();
    render(UnboundExample);
    expect(screen.getByTestId("state")).toHaveTextContent("undefined");
    await user.hover(trigger());
    await settle();
    expect(screen.getByTestId("state")).toHaveTextContent("true");
    expect(card()).not.toBeNull();
    await user.keyboard("{Escape}");
    await settle();
    expect(screen.getByTestId("state")).toHaveTextContent("false");
    expect(card()).toBeNull();
  });

  it("requests an open from a controlled parent that keeps it closed", async () => {
    const user = setup();
    const onOpenChange = vi.fn();
    render(KeptClosedExample, { onOpenChange });
    await user.hover(trigger());
    await settle();
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(card()).toBeNull();
  });

  it("keeps content mounted until its exit animation finishes", async () => {
    const user = setup();
    const exit = stubExitAnimation();
    render(Example, { openDelay: 0 });
    await focus(trigger());
    const content = card() as HTMLElement;

    await user.keyboard("{Escape}");
    await settle();
    expect(card()).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
    expect(content.parentElement).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("data-state", "closed");

    exit.finish();
    await vi.advanceTimersByTimeAsync(100);
    await settle();
    expect(card()).toBeNull();
    expect(document.querySelector('[data-slot="positioner"]')).toBeNull();
  });

  it("keeps content mounted while closed with forceMount", async () => {
    const user = setup();
    render(Example, { forceMount: true, openDelay: 0 });
    await settle();
    const content = card() as HTMLElement;
    expect(content).toHaveAttribute("data-state", "closed");

    await focus(trigger());
    expect(content).toHaveAttribute("data-state", "open");
    await user.keyboard("{Escape}");
    await settle();
    expect(card()).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
  });

  it("renders the trigger as another tag through as", async () => {
    const user = setup();
    render(AsExample);
    const custom = screen.getByTestId("custom");
    expect(custom.tagName).toBe("BUTTON");
    expect(custom).toHaveAttribute("data-slot", "trigger");
    await user.hover(custom);
    await settle();
    expect(card()).toHaveTextContent("Ada Lovelace");
    expect(custom).toHaveAttribute("data-state", "open");
  });

  it("starts its effects after mount when it is open from the start", async () => {
    const user = setup();
    render(Example, { defaultOpen: true });
    await settle();

    // The positioner was measured and the card joined the Escape stack: both need the part
    // refs, which exist only once the parts have mounted.
    expect(card()?.parentElement?.style.transform).toContain("translate3d");
    await user.keyboard("{Escape}");
    await settle();
    expect(card()).toBeNull();
  });

  it("gives each root its own id from $props.id()", () => {
    render(TwinExample);
    const first = screen.getByRole("link", { name: "First" });
    const second = screen.getByRole("link", { name: "Second" });
    expect(first.id).toMatch(/^kimak-.+:trigger$/);
    expect(first.id).not.toBe(second.id);
  });

  describe("refs", () => {
    /** Records every node the machine stores for the trigger. */
    function recordTriggerRefs() {
      const writes: Array<HTMLElement | null> = [];
      let service: HoverCardService | undefined;
      const onService = (next: HoverCardService) => {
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
      await advance(700);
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

  it("re-renders useHoverCard consumers when the card opens", async () => {
    const user = setup();
    render(StateExample);
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    await user.hover(trigger());
    await settle();
    expect(screen.getByTestId("state")).toHaveTextContent("open");
  });

  it("does not make an effect that fires its handlers depend on the hover card", async () => {
    const onRun = vi.fn();
    // A handler can run inside another component's effect (a dialog that moves focus onto the
    // trigger), and `trackHoverCard` listens to `focusin` and `focusout` on the document, which
    // fire in the effect that moves focus. Reading the snapshot there must not subscribe that
    // effect to the hover card, or it would restart every time the card changes.
    const view = render(EffectExample, { onRun });
    await settle();
    expect(card()).not.toBeNull();
    expect(onRun).toHaveBeenCalledTimes(1);

    // The effect reruns on its own change of `target`, and moves focus onto the trigger.
    await view.rerender({ onRun, target: "trigger" });
    await settle();
    expect(trigger()).toHaveFocus();
    expect(onRun).toHaveBeenCalledTimes(2);

    // Into the content: `focusin` reaches `trackHoverCard`.
    await view.rerender({ onRun, target: "link" });
    await settle();
    expect(screen.getByRole("link", { name: "Full profile" })).toHaveFocus();
    expect(onRun).toHaveBeenCalledTimes(3);

    // Out of it: `focusout` starts the close delay, and the close changes the hover card.
    await view.rerender({ onRun, target: "outside" });
    await settle();
    expect(outside()).toHaveFocus();
    await advance(300);
    expect(card()).toBeNull();
    expect(onRun).toHaveBeenCalledTimes(4);
    await advance(2000);
    expect(onRun).toHaveBeenCalledTimes(4);
  });

  it("does not make an effect that sends events to the hover card depend on it", async () => {
    const user = setup();
    const onRun = vi.fn();
    // The machine tells its subscribers while the sender's effect runs: the hover controller
    // reads the snapshot there. That read must not subscribe the effect to the hover card.
    render(OpenerExample, { onRun });
    await settle();
    expect(card()).not.toBeNull();
    expect(onRun).toHaveBeenCalledTimes(1);

    await focus(trigger());
    await user.keyboard("{Escape}");
    await settle();
    expect(card()).toBeNull();
    expect(onRun).toHaveBeenCalledTimes(1);
  });

  it("leaves no timers after the hover card unmounts", async () => {
    const user = setup();
    const view = render(Example, { closeDelay: 500 });
    await user.hover(trigger());
    await settle();
    // `element.focus()` in jsdom schedules a zero-delay timer of its own.
    vi.advanceTimersByTime(0);
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    view.unmount();
    // The ref callback reports the trigger gone in a microtask.
    await settle();
    expect(vi.getTimerCount()).toBe(0);
  });

  describe("inside a dialog", () => {
    const dialog = () => screen.queryByRole("dialog");

    it("closes the hover card on Escape before the dialog", async () => {
      const user = setup();
      render(DialogExample);
      await user.click(screen.getByRole("button", { name: "Open dialog" }));
      await settle();
      expect(dialog()).toBeInTheDocument();

      await focus(trigger("Info"));
      expect(card()).toHaveTextContent("Ada Lovelace, mathematician");

      await user.keyboard("{Escape}");
      await settle();
      expect(card()).toBeNull();
      expect(dialog()).toBeInTheDocument();
      expect(trigger("Info")).toHaveFocus();

      await user.keyboard("{Escape}");
      await settle();
      expect(dialog()).toBeNull();
    });

    it("still lets the dialog see a press outside while the hover card is open", async () => {
      const user = setup();
      render(DialogExample);
      await user.click(screen.getByRole("button", { name: "Open dialog" }));
      await settle();
      await focus(trigger("Info"));
      expect(card()).not.toBeNull();
      await user.click(document.body);
      await settle();
      expect(card()).toBeNull();
      expect(dialog()).toBeNull();
    });
  });
});

describe("HoverCard accessibility", () => {
  // axe waits on timers, so this suite runs on the real clock.
  it("has no axe violations open and closed", async () => {
    const user = userEvent.setup();
    const { container } = render(Example, { withArrow: true, openDelay: 0 });
    await expectNoAxeViolations(container);
    await user.tab();
    await settle();
    expect(card()).not.toBeNull();
    await expectNoAxeViolations(document.body);
  });
});
