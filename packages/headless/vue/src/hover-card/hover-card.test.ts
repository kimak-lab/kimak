import { mount } from "@vue/test-utils";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { machinePropKeys } from "@kimak/core";
import { hoverCardSpec } from "@kimak/spec";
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
  HoverCard,
  HoverCardArrow,
  HoverCardContent,
  HoverCardPortal,
  HoverCardPositioner,
  HoverCardRoot,
  HoverCardTrigger,
  useHoverCard,
} from "./index.js";

const Example = defineComponent({
  name: "HoverCardExample",
  inheritAttrs: false,
  props: {
    label: { type: String, default: "Profile" },
    forceMount: { type: Boolean, default: undefined },
    withArrow: Boolean,
    onLinkClick: Function,
  },
  setup(props, { attrs }) {
    return () => [
      h(HoverCardRoot, attrs, () => [
        h(HoverCardTrigger, { href: "#profile" }, () => props.label),
        h(HoverCardPortal, null, () =>
          h(HoverCardPositioner, { forceMount: props.forceMount }, () =>
            h(HoverCardContent, { forceMount: props.forceMount }, () => [
              h("p", "Ada Lovelace, mathematician"),
              h(
                "a",
                {
                  href: "#ada",
                  onClick: (event: Event) => {
                    event.preventDefault();
                    props.onLinkClick?.();
                  },
                },
                "Full profile",
              ),
              props.withArrow ? h(HoverCardArrow) : null,
            ]),
          ),
        ),
      ]),
      h("button", { type: "button" }, "Outside"),
    ];
  },
});

function find(selector: string, name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>(selector)).find(
    (node) => node.textContent?.trim() === name,
  );
  if (!match) throw new Error(`No ${selector} named ${name}`);
  return match;
}

const link = (name: string) => find("a", name);
const trigger = (name = "Profile") => link(name);
const outside = () => find("button", "Outside");
const card = () =>
  document.querySelector<HTMLElement>('[data-scope="hover-card"][data-slot="content"]');

let unmount: (() => void) | undefined;

function render(component: Component, props: Record<string, unknown> = {}) {
  const wrapper = mount(component, { props, attachTo: document.body });
  unmount = () => wrapper.unmount();
  return wrapper;
}

/** Lets Vue flush what a change caused, including the ids core learns from refs. */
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
 * Moves the pointer off whatever it rests on and away from the page's cards, in two steps like
 * a real pointer: `pointerleave` carries the first position outside, and the move that follows
 * leaves the safe area the card keeps for a pointer on its way to the content.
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

describe("HoverCard", () => {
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
    expect(HoverCard).toEqual({
      Root: HoverCardRoot,
      Trigger: HoverCardTrigger,
      Portal: HoverCardPortal,
      Positioner: HoverCardPositioner,
      Content: HoverCardContent,
      Arrow: HoverCardArrow,
    });
  });

  it("declares every machine prop from the spec", () => {
    expect(Object.keys(HoverCardRoot.props)).toEqual(
      expect.arrayContaining([...machinePropKeys(hoverCardSpec)]),
    );
  });

  it("throws when a part is used outside its root", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => mount(HoverCardTrigger)).toThrow(
      "[kimak] HoverCard parts must be wrapped in HoverCardRoot",
    );
    warn.mockRestore();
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
    expect(content).not.toBeNull();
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
    expect(content.parentElement?.parentElement).toBe(document.body);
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
      const inside = link("Full profile");
      await user.hover(inside);
      await user.click(inside);
      await settle();
      expect(onLinkClick).toHaveBeenCalledTimes(1);
      expect(inside).toHaveFocus();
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
      await focus(link("Full profile"));
      await advance(2000);
      expect(card()).not.toBeNull();
      expect(link("Full profile")).toHaveFocus();
    });

    it("leaves the text of the content selectable and open while a selection is dragged out", async () => {
      const user = setup();
      render(Example, { openDelay: 0 });
      await user.hover(trigger());
      await settle();
      const text = find("p", "Ada Lovelace, mathematician");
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
    const wrapper = render(Example, { openDelay: 0, disabled: true });
    await user.hover(trigger());
    await focus(trigger());
    await advance(2000);
    expect(card()).toBeNull();

    await wrapper.setProps({ disabled: false });
    await blur(trigger());
    await moveAway(user);
    await user.hover(trigger());
    await settle();
    expect(card()).not.toBeNull();
    await wrapper.setProps({ disabled: true });
    await settle();
    expect(card()).toBeNull();
    await wrapper.setProps({ disabled: false });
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
    await user.click(find("button", "Toggle"));
    await settle();
    expect(state()).toHaveTextContent("open");
    expect(card()).not.toBeNull();
    await focus(trigger());
    await user.keyboard("{Escape}");
    await settle();
    expect(state()).toHaveTextContent("closed");
    expect(card()).toBeNull();
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it("emits update:open and calls onOpenChange once per change", async () => {
    const user = setup();
    const onUpdate = vi.fn();
    const onOpenChange = vi.fn();
    render(Example, { openDelay: 0, "onUpdate:open": onUpdate, onOpenChange });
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
    render(
      defineComponent({
        setup() {
          return () =>
            h(HoverCardRoot, { openDelay: 0 }, () => [
              h(
                HoverCardTrigger,
                { as: "button", type: "button", "data-testid": "custom" },
                () => "Profile",
              ),
              h(HoverCardPortal, null, () =>
                h(HoverCardPositioner, null, () => h(HoverCardContent, null, () => "Ada Lovelace")),
              ),
            ]);
        },
      }),
    );
    const custom = document.querySelector<HTMLElement>('[data-testid="custom"]') as HTMLElement;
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
    // refs, which do not exist yet while `setup()` runs.
    expect(card()?.parentElement?.style.transform).toContain("translate3d");
    await user.keyboard("{Escape}");
    await settle();
    expect(card()).toBeNull();
  });

  it("re-renders useHoverCard consumers when the card opens", async () => {
    const user = setup();
    const State = defineComponent({
      setup() {
        const getHoverCard = useHoverCard();
        return () => h("span", { "data-testid": "state" }, getHoverCard().open ? "open" : "closed");
      },
    });
    render(
      defineComponent({
        setup() {
          return () =>
            h(HoverCardRoot, { openDelay: 0 }, () => [
              h(HoverCardTrigger, { href: "#profile" }, () => "Profile"),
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

  it("does not make an effect that fires its handlers depend on the hover card", async () => {
    render(Example, { openDelay: 0 });
    // A handler can run inside another component's effect (a dialog that moves focus onto the
    // trigger). Reading the snapshot there must not subscribe that effect to the hover card, or
    // the effect would restart every time the card changes.
    let runs = 0;
    const stop = watchEffect(() => {
      runs += 1;
      trigger().focus();
    });
    await settle();
    expect(card()).not.toBeNull();
    expect(runs).toBe(1);
    stop();
  });

  it("leaves no timers after the hover card unmounts", async () => {
    const user = setup();
    const wrapper = render(Example, { closeDelay: 500 });
    await user.hover(trigger());
    // `element.focus()` in jsdom schedules a zero-delay timer of its own.
    vi.advanceTimersByTime(0);
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    wrapper.unmount();
    unmount = undefined;
    // The ref callback reports the trigger gone in a microtask.
    await Promise.resolve();
    await settle();
    expect(vi.getTimerCount()).toBe(0);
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
                h(Example, { label: "Info", openDelay: 0 }),
                h(DialogClose, null, () => "Close"),
              ]),
            ),
          ]);
      },
    });
    const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]');

    it("closes the hover card on Escape before the dialog", async () => {
      const user = setup();
      render(InDialog);
      await user.click(find("button", "Open dialog"));
      await settle();
      expect(dialog()).not.toBeNull();

      await focus(trigger("Info"));
      expect(card()).toHaveTextContent("Ada Lovelace, mathematician");

      await user.keyboard("{Escape}");
      await settle();
      expect(card()).toBeNull();
      expect(dialog()).not.toBeNull();
      expect(trigger("Info")).toHaveFocus();

      await user.keyboard("{Escape}");
      await settle();
      expect(dialog()).toBeNull();
    });

    it("still lets the dialog see a press outside while the hover card is open", async () => {
      const user = setup();
      render(InDialog);
      await user.click(find("button", "Open dialog"));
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

describe("HoverCard on the server", () => {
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
    expect(closed).not.toContain('data-slot="content"');
    // The portal renders nothing on the server, so the markup matches the first client render.
    expect(open).toContain('data-slot="trigger"');
    expect(open).toContain('data-state="open"');
    expect(open).not.toContain('data-slot="content"');
  });

  it("renders open content inline on the server", async () => {
    const Inline = defineComponent({
      setup() {
        return () =>
          h(HoverCardRoot, { defaultOpen: true }, () => [
            h(HoverCardTrigger, { href: "#profile" }, () => "Profile"),
            h(HoverCardPositioner, null, () =>
              h(HoverCardContent, null, () => ["Ada Lovelace", h(HoverCardArrow)]),
            ),
          ]);
      },
    });
    vi.stubGlobal("document", undefined);
    let html: string;
    try {
      html = await renderToString(createSSRApp(Inline));
    } finally {
      vi.unstubAllGlobals();
    }
    expect(html).toContain('data-slot="content"');
    expect(html).toContain('data-slot="arrow"');
    expect(html).not.toContain("role=");
  });

  it("opens on hover after server rendering and hydration", async () => {
    const html = await renderToString(createSSRApp(Example, { openDelay: 0 }));
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    const app = createSSRApp(Example, { openDelay: 0 });
    app.mount(container);
    await settle();
    expect(card()).toBeNull();

    const user = userEvent.setup();
    await user.hover(trigger());
    await settle();
    expect(card()).toHaveTextContent("Ada Lovelace, mathematician");
    expect(trigger()).toHaveAttribute("data-state", "open");
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    app.unmount();
    container.remove();
    warn.mockRestore();
    error.mockRestore();
  });

  it("shows an open card after server rendering and hydration", async () => {
    const html = await renderToString(createSSRApp(Example, { defaultOpen: true }));
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    const app = createSSRApp(Example, { defaultOpen: true });
    app.mount(container);
    await settle();

    expect(card()).not.toBeNull();
    expect(trigger()).toHaveAttribute("data-state", "open");
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    app.unmount();
    container.remove();
    warn.mockRestore();
    error.mockRestore();
  });
});

describe("HoverCard accessibility", () => {
  // axe waits on timers, so this suite runs on the real clock.
  it("has no axe violations open and closed", async () => {
    const user = userEvent.setup();
    const wrapper = mount(Example, {
      props: { withArrow: true, openDelay: 0 },
      attachTo: document.body,
    });
    await expectNoAxeViolations(wrapper.element.parentElement as HTMLElement);
    await user.tab();
    await settle();
    expect(card()).not.toBeNull();
    await expectNoAxeViolations(document.body);
    wrapper.unmount();
  });
});
