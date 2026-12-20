import { mount } from "@vue/test-utils";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { machinePropKeys } from "@kimak/core";
import { tooltipSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { createSSRApp, defineComponent, h, nextTick, ref, watchEffect, type Component } from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
} from "./index.js";

const Example = defineComponent({
  name: "TooltipExample",
  inheritAttrs: false,
  props: {
    label: { type: String, default: "Save" },
    text: { type: String, default: "Save the document" },
    forceMount: { type: Boolean, default: undefined },
    withArrow: Boolean,
  },
  setup(props, { attrs }) {
    return () => [
      h(TooltipRoot, attrs, () => [
        h(TooltipTrigger, null, () => props.label),
        h(TooltipPortal, null, () =>
          h(TooltipPositioner, { forceMount: props.forceMount }, () =>
            h(TooltipContent, { forceMount: props.forceMount }, () => [
              props.text,
              props.withArrow ? h(TooltipArrow) : null,
            ]),
          ),
        ),
      ]),
      h("button", { type: "button" }, "Outside"),
    ];
  },
});

function button(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("button")).find(
    (node) => node.textContent?.trim() === name,
  );
  if (!match) throw new Error(`No button named ${name}`);
  return match;
}

const trigger = (name = "Save") => button(name);
const tooltip = () => document.querySelector<HTMLElement>('[role="tooltip"]');
const tooltips = () => Array.from(document.querySelectorAll<HTMLElement>('[role="tooltip"]'));

let unmount: (() => void) | undefined;

function render(component: Component, props: Record<string, unknown> = {}) {
  const wrapper = mount(component, { props, attachTo: document.body });
  unmount = () => wrapper.unmount();
  return wrapper;
}

/**
 * Lets Vue flush what a change caused. Part ids that core learns from refs (`aria-describedby`)
 * arrive one render after the part mounts, so one tick is not always enough.
 */
async function settle() {
  await nextTick();
  await nextTick();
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

/** Runs the fake timers, then lets Vue render what they caused. */
async function advance(ms: number) {
  vi.advanceTimersByTime(ms);
  await settle();
}

/**
 * Moves the pointer off whatever it rests on and away from the page's tooltips, in two steps like
 * a real pointer: `pointerleave` carries the first position outside, and the move that follows
 * leaves the safe area the tooltip keeps for a pointer on its way to the content.
 */
async function moveAway(user: UserEvent) {
  await user.pointer({ target: document.body, coords: { clientX: 300, clientY: 300 } });
  await user.pointer({ target: document.body, coords: { clientX: 900, clientY: 900 } });
  await settle();
}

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
    unmount?.();
    unmount = undefined;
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

  it("declares every machine prop from the spec", () => {
    expect(Object.keys(TooltipRoot.props)).toEqual(
      expect.arrayContaining([...machinePropKeys(tooltipSpec)]),
    );
  });

  it("throws when a part is used outside its root", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => mount(TooltipTrigger)).toThrow(
      "[kimak] Tooltip parts must be wrapped in TooltipRoot",
    );
    warn.mockRestore();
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
          "shift" in binding && binding.shift ? document.body : button("Outside"),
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

    const content = tooltip() as HTMLElement;
    expect(content).not.toBeNull();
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
    expect(tooltip()).toHaveAttribute("data-state", "open");
    expect(tooltip()).toHaveAttribute("data-instant");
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
    const wrapper = render(Example, { openDelay: 0 });
    await user.hover(trigger());
    await settle();
    expect(tooltip()).not.toBeNull();
    await user.click(trigger());
    await settle();
    expect(tooltip()).toBeNull();

    await wrapper.setProps({ closeOnPointerDown: false });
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
    await user.click(button("Outside"));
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
    const content = tooltip() as HTMLElement;
    await user.hover(content);
    await advance(2000);
    expect(tooltip()).toBe(content);
    await moveAway(user);
    await user.pointer({ target: button("Outside") });
    await settle();
    expect(tooltip()).toBeNull();
  });

  it("does not open while disabled and closes when it becomes disabled", async () => {
    const user = setup();
    const wrapper = render(Example, { openDelay: 0, disabled: true });
    await user.hover(trigger());
    await focus(trigger());
    await advance(2000);
    expect(tooltip()).toBeNull();

    await wrapper.setProps({ disabled: false });
    await blur(trigger());
    await moveAway(user);
    await user.hover(trigger());
    await settle();
    expect(tooltip()).not.toBeNull();
    await wrapper.setProps({ disabled: true });
    await settle();
    expect(tooltip()).toBeNull();
    await wrapper.setProps({ disabled: false });
    await settle();
    expect(tooltip()).toBeNull();
  });

  it("reports data-side and data-align on the positioner, content, and arrow", async () => {
    const user = setup();
    render(Example, { openDelay: 0, withArrow: true, side: "bottom", align: "start" });
    await user.hover(trigger());
    await settle();
    const content = tooltip() as HTMLElement;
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
    const content = tooltip() as HTMLElement;
    const arrow = content.querySelector('[data-slot="arrow"]');
    expect(arrow).toHaveAttribute("aria-hidden", "true");
    expect(arrow).toHaveAttribute("data-scope", "tooltip");
    expect(content).toHaveAccessibleName("Save the document");
  });

  it("follows a controlled v-model:open", async () => {
    const user = setup();
    const open = ref(false);
    const onOpenChange = vi.fn();
    render(
      defineComponent({
        setup() {
          return () => [
            h("span", { "data-testid": "state" }, open.value ? "open" : "closed"),
            h("button", { type: "button", onClick: () => (open.value = !open.value) }, "Toggle"),
            h(Example, {
              open: open.value,
              onOpenChange,
              "onUpdate:open": (next: boolean) => {
                open.value = next;
              },
            }),
          ];
        },
      }),
    );
    const state = () => document.querySelector('[data-testid="state"]');
    await user.click(button("Toggle"));
    await settle();
    expect(state()).toHaveTextContent("open");
    expect(tooltip()).not.toBeNull();
    await focus(trigger());
    await user.keyboard("{Escape}");
    await settle();
    expect(state()).toHaveTextContent("closed");
    expect(tooltip()).toBeNull();
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it("emits update:open and calls onOpenChange once per change", async () => {
    const user = setup();
    const onUpdate = vi.fn();
    const onOpenChange = vi.fn();
    render(Example, { "onUpdate:open": onUpdate, onOpenChange });
    await focus(trigger());
    await user.keyboard("{Escape}");
    await settle();
    expect(onUpdate.mock.calls).toEqual([[true], [false]]);
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("requests an open from a controlled parent that keeps it closed", async () => {
    const user = setup();
    const onOpenChange = vi.fn();
    render(Example, { open: false, openDelay: 0, onOpenChange });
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
    const content = tooltip() as HTMLElement;

    await user.keyboard("{Escape}");
    await settle();
    expect(tooltip()).toBe(content);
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
    const content = tooltip() as HTMLElement;
    expect(content).toHaveAttribute("data-state", "closed");
    expect(trigger()).not.toHaveAttribute("aria-describedby");

    await focus(trigger());
    expect(content).toHaveAttribute("data-state", "open");
    expect(content).toHaveAttribute("data-instant");
    expect(trigger()).toHaveAttribute("aria-describedby", content.id);
    await user.keyboard("{Escape}");
    await settle();
    expect(tooltip()).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
    expect(trigger()).not.toHaveAttribute("aria-describedby");
  });

  it("renders the trigger as another tag through as", async () => {
    const user = setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(TooltipRoot, { openDelay: 0 }, () => [
              h(
                TooltipTrigger,
                { as: "a", href: "/docs", type: "button", "data-testid": "custom" },
                () => "Docs",
              ),
              h(TooltipPortal, null, () =>
                h(TooltipPositioner, null, () => h(TooltipContent, null, () => "Open the docs")),
              ),
            ]);
        },
      }),
    );
    const custom = document.querySelector<HTMLElement>('[data-testid="custom"]') as HTMLElement;
    expect(custom.tagName).toBe("A");
    expect(custom).toHaveAttribute("data-slot", "trigger");
    // `connect()` emits `type="button"`, and so did the consumer: neither belongs on a link.
    expect(custom).not.toHaveAttribute("type");
    await user.hover(custom);
    await settle();
    expect(custom).toHaveAttribute("aria-describedby", tooltip()?.id);
  });

  it("starts its effects after mount when it is open from the start", async () => {
    const user = setup();
    render(Example, { defaultOpen: true });
    await settle();

    // The positioner was measured and the tooltip joined the Escape stack: both need the part
    // refs, which do not exist yet while `setup()` runs.
    expect(tooltip()?.parentElement?.style.transform).toContain("translate3d");
    await user.keyboard("{Escape}");
    await settle();
    expect(tooltip()).toBeNull();
  });

  it("re-renders useTooltip consumers when the tooltip opens", async () => {
    const user = setup();
    const State = defineComponent({
      setup() {
        const getTooltip = useTooltip();
        return () => h("span", { "data-testid": "state" }, getTooltip().open ? "open" : "closed");
      },
    });
    render(
      defineComponent({
        setup() {
          return () =>
            h(TooltipRoot, { openDelay: 0 }, () => [
              h(TooltipTrigger, null, () => "Save"),
              h(State),
            ]);
        },
      }),
    );
    const state = () => document.querySelector('[data-testid="state"]');
    expect(state()).toHaveTextContent("closed");
    await user.hover(trigger());
    await settle();
    expect(state()).toHaveTextContent("open");
  });

  it("does not make an effect that fires its handlers depend on the tooltip", async () => {
    render(Example);
    // A handler can run inside another component's effect (a dialog that moves focus onto the
    // trigger). Reading the snapshot there must not subscribe that effect to the tooltip, or the
    // effect would restart every time the tooltip changes.
    let runs = 0;
    const stop = watchEffect(() => {
      runs += 1;
      trigger().focus();
    });
    await settle();
    expect(tooltip()).not.toBeNull();
    expect(runs).toBe(1);
    stop();
  });

  it("leaves no timers after the tooltip unmounts", async () => {
    const user = setup();
    const wrapper = render(Example, { closeDelay: 500 });
    await user.hover(trigger());
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    wrapper.unmount();
    unmount = undefined;
    // The ref callback reports the trigger gone in a microtask.
    await Promise.resolve();
    await settle();
    expect(vi.getTimerCount()).toBe(0);
  });

  describe("TooltipProvider", () => {
    const Toolbar = defineComponent({
      name: "TooltipToolbar",
      props: {
        provider: { type: Object, default: () => ({}) },
        first: { type: Object, default: () => ({}) },
      },
      setup(props) {
        return () =>
          h(TooltipProvider, props.provider, () => [
            h(Example, { label: "Bold", text: "Bold text", ...props.first }),
            h(Example, { label: "Italic", text: "Italic text" }),
          ]);
      },
    });

    it("renders no element of its own", () => {
      render(Toolbar);
      expect(trigger("Bold").parentElement).toBe(trigger("Italic").parentElement);
    });

    it("uses the delays of the provider unless a tooltip sets its own", async () => {
      const user = setup();
      render(Toolbar, { provider: { openDelay: 100 }, first: { openDelay: 400 } });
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
      render(Toolbar, { provider: { openDelay: 0, closeDelay: 150 } });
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
      render(Toolbar, { provider: { openDelay: 500, skipDelay: 300 } });
      await user.hover(trigger("Bold"));
      await advance(500);
      expect(tooltip()).toHaveTextContent("Bold text");

      await user.hover(trigger("Italic"));
      await settle();
      expect(tooltip()).toHaveTextContent("Italic text");
      expect(tooltip()).toHaveAttribute("data-state", "open");
      expect(tooltip()).toHaveAttribute("data-instant");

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
      const wrapper = render(Toolbar, { provider: { openDelay: 1000 } });
      await wrapper.setProps({ provider: { openDelay: 100 } });
      await user.hover(trigger("Bold"));
      await advance(99);
      expect(tooltip()).toBeNull();
      await advance(1);
      expect(tooltip()).toHaveTextContent("Bold text");
    });

    it("keeps one tooltip open at a time", async () => {
      const user = setup();
      render(Toolbar, { provider: { openDelay: 0 } });
      await focus(trigger("Bold"));
      expect(tooltips()).toHaveLength(1);
      await user.hover(trigger("Italic"));
      await settle();
      expect(tooltips()).toHaveLength(1);
      expect(tooltip()).toHaveTextContent("Italic text");
      expect(trigger("Bold")).toHaveAttribute("data-state", "closed");
    });

    it("does not link tooltips outside the provider", async () => {
      const user = setup();
      render(
        defineComponent({
          setup() {
            return () => [
              h(Example, { label: "Bold", text: "Bold text", openDelay: 0 }),
              h(Example, { label: "Italic", text: "Italic text", openDelay: 0 }),
            ];
          },
        }),
      );
      await focus(trigger("Bold"));
      await user.hover(trigger("Italic"));
      await settle();
      expect(tooltips()).toHaveLength(2);
    });
  });

  describe("on a disabled control", () => {
    const content = () =>
      h(TooltipPortal, null, () =>
        h(TooltipPositioner, null, () => h(TooltipContent, null, () => "Nothing to save")),
      );

    it("cannot be reached by the keyboard on a disabled button", async () => {
      const user = setup();
      render(
        defineComponent({
          setup() {
            return () =>
              h(TooltipRoot, { openDelay: 0 }, () => [
                h(TooltipTrigger, { disabled: true }, () => "Save"),
                content(),
              ]);
          },
        }),
      );
      await user.tab();
      await settle();
      expect(trigger()).not.toHaveFocus();
      await advance(2000);
      expect(tooltip()).toBeNull();
    });

    // React puts the trigger on a wrapper and relies on `focus` bubbling from the control inside.
    // In Vue `onFocus` does not bubble, and a disabled button never takes focus anyway: the
    // wrapper is the focusable trigger, so the test reaches it with the keyboard as well.
    it("opens from a wrapper around a disabled button", async () => {
      const user = setup();
      render(
        defineComponent({
          setup() {
            return () =>
              h(TooltipRoot, { openDelay: 0 }, () => [
                h(TooltipTrigger, { as: "span", tabindex: 0 }, () =>
                  h("button", { type: "button", disabled: true }, "Save"),
                ),
                content(),
              ]);
          },
        }),
      );
      const wrapper = document.querySelector<HTMLElement>('[data-slot="trigger"]') as HTMLElement;
      expect(wrapper.tagName).toBe("SPAN");
      await user.hover(wrapper);
      await settle();
      expect(tooltip()).toHaveTextContent("Nothing to save");
      expect(wrapper).toHaveAttribute("aria-describedby", tooltip()?.id);

      await moveAway(user);
      expect(tooltip()).toBeNull();
      await user.tab();
      await settle();
      expect(wrapper).toHaveFocus();
      expect(tooltip()).toHaveTextContent("Nothing to save");
    });

    // React composes the trigger onto a `ButtonRoot` with `focusableWhenDisabled`. A Vue part
    // takes a tag name in `as`, not a component, so the trigger itself is the button that stays
    // focusable: `aria-disabled` instead of the native `disabled`.
    it("opens from a button that stays focusable while disabled", async () => {
      const user = setup();
      render(
        defineComponent({
          setup() {
            return () =>
              h(TooltipRoot, { openDelay: 0 }, () => [
                h(TooltipTrigger, { "aria-disabled": "true" }, () => "Save"),
                content(),
              ]);
          },
        }),
      );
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
    const InDialog = defineComponent({
      setup() {
        return () =>
          h(DialogRoot, null, () => [
            h(DialogTrigger, null, () => "Open dialog"),
            h(DialogPortal, null, () =>
              h(DialogContent, null, () => [
                h(DialogTitle, null, () => "Settings"),
                h(Example, { label: "Info", text: "More about settings" }),
                h(DialogClose, null, () => "Close"),
              ]),
            ),
          ]);
      },
    });
    const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]');

    it("closes the tooltip on Escape before the dialog", async () => {
      const user = setup();
      render(InDialog);
      await user.click(button("Open dialog"));
      await settle();
      expect(dialog()).not.toBeNull();

      await focus(trigger("Info"));
      expect(tooltip()).toHaveTextContent("More about settings");

      await user.keyboard("{Escape}");
      await settle();
      expect(tooltip()).toBeNull();
      expect(dialog()).not.toBeNull();
      expect(trigger("Info")).toHaveFocus();

      await user.keyboard("{Escape}");
      await settle();
      expect(dialog()).toBeNull();
    });

    it("still lets the dialog see a press outside while the tooltip is open", async () => {
      const user = setup();
      render(InDialog);
      await user.click(button("Open dialog"));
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

describe("Tooltip on the server", () => {
  it("renders on the server while closed and while open without touching the document", async () => {
    vi.stubGlobal("document", undefined);
    let closed: string;
    let open: string;
    try {
      closed = await renderToString(createSSRApp(Example));
      open = await renderToString(createSSRApp(Example, { defaultOpen: true }));
    } finally {
      vi.unstubAllGlobals();
    }
    expect(closed).toContain('data-slot="trigger"');
    expect(closed).toContain('data-state="closed"');
    expect(closed).not.toContain('role="tooltip"');
    // The portal renders nothing on the server, so the markup matches the first client render.
    expect(open).toContain('data-slot="trigger"');
    expect(open).toContain('data-state="open"');
    expect(open).not.toContain('role="tooltip"');
  });

  it("renders open content inline on the server", async () => {
    const Inline = defineComponent({
      setup() {
        return () =>
          h(TooltipProvider, null, () =>
            h(TooltipRoot, { defaultOpen: true }, () => [
              h(TooltipTrigger, null, () => "Save"),
              h(TooltipPositioner, null, () =>
                h(TooltipContent, null, () => ["Save the document", h(TooltipArrow)]),
              ),
            ]),
          );
      },
    });
    vi.stubGlobal("document", undefined);
    let html: string;
    try {
      html = await renderToString(createSSRApp(Inline));
    } finally {
      vi.unstubAllGlobals();
    }
    expect(html).toContain('role="tooltip"');
    expect(html).toMatch(/data-instant[ >]/);
    expect(html).toContain('data-slot="arrow"');
  });

  it("wires aria-describedby after server rendering and hydration", async () => {
    const html = await renderToString(createSSRApp(Example, { defaultOpen: true }));
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    const app = createSSRApp(Example, { defaultOpen: true });
    app.mount(container);
    await settle();

    const content = tooltip();
    expect(content).not.toBeNull();
    expect(button("Save")).toHaveAttribute("aria-describedby", content?.id);
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    app.unmount();
    warn.mockRestore();
    error.mockRestore();
  });
});

describe("Tooltip accessibility", () => {
  // axe waits on timers, so this suite runs on the real clock.
  it("has no axe violations open and closed", async () => {
    const user = userEvent.setup();
    const wrapper = mount(Example, { props: { withArrow: true }, attachTo: document.body });
    await expectNoAxeViolations(wrapper.element.parentElement as HTMLElement);
    await user.tab();
    await settle();
    expect(tooltip()).not.toBeNull();
    await expectNoAxeViolations(document.body);
    wrapper.unmount();
  });
});
