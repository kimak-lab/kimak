import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { machinePropKeys } from "@kimak/core";
import { popoverSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { createSSRApp, defineComponent, h, nextTick, ref, type Component } from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverPositioner,
  PopoverRoot,
  PopoverTitle,
  PopoverTrigger,
} from "./index.js";

const Example = defineComponent({
  name: "PopoverExample",
  inheritAttrs: false,
  props: {
    withTitle: { type: Boolean, default: true },
    forceMount: { type: Boolean, default: undefined },
  },
  setup(props, { attrs }) {
    return () => [
      h(Popover.Root, attrs, () => [
        h(Popover.Trigger, null, () => "Settings"),
        h(Popover.Positioner, { forceMount: props.forceMount }, () =>
          h(Popover.Content, { forceMount: props.forceMount }, () => [
            props.withTitle ? h(Popover.Title, null, () => "Display") : null,
            h(Popover.Description, null, () => "Pick a density."),
            h("button", { type: "button" }, "Compact"),
            h(Popover.Close, null, () => "Done"),
          ]),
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

const trigger = () => button("Settings");
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]');

let unmount: (() => void) | undefined;

function render(component: Component, props: Record<string, unknown> = {}) {
  const wrapper = mount(component, { props, attachTo: document.body });
  unmount = () => wrapper.unmount();
  return wrapper;
}

afterEach(() => {
  unmount?.();
  unmount = undefined;
});

/**
 * Stubs `Element.getAnimations` with one running exit animation that ends when
 * `finish()` is called. jsdom has no Web Animations, so without the stub
 * presence parts unmount at once.
 */
function stubExitAnimation() {
  let resolveFinished: () => void = () => {};
  const animation = {
    playState: "running" as AnimationPlayState,
    effect: {
      getTiming: () => ({ iterations: 1 }),
      getComputedTiming: () => ({ endTime: 150 }),
    },
    finished: new Promise<void>((resolve) => {
      resolveFinished = resolve;
    }),
  };
  const prototype = Element.prototype as Partial<Element>;
  const original = Object.getOwnPropertyDescriptor(Element.prototype, "getAnimations");
  prototype.getAnimations = () =>
    animation.playState === "running" ? [animation as unknown as Animation] : [];
  return {
    finish() {
      animation.playState = "finished";
      resolveFinished();
    },
    restore() {
      if (original) Object.defineProperty(Element.prototype, "getAnimations", original);
      else delete prototype.getAnimations;
    },
  };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

describe("Popover", () => {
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

  it("declares every machine prop from the spec", () => {
    expect(Object.keys(PopoverRoot.props)).toEqual(
      expect.arrayContaining([...machinePropKeys(popoverSpec)]),
    );
  });

  it("throws when a part renders outside PopoverRoot", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => mount(PopoverTrigger)).toThrow(
      "[kimak] Popover parts must be wrapped in PopoverRoot",
    );
    warn.mockRestore();
  });

  it("does not mount content while closed", () => {
    render(Example);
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
    render(Example);
    await user.click(trigger());

    const content = dialog() as HTMLElement;
    expect(content).not.toBeNull();
    expect(content).toHaveAccessibleName("Display");
    expect(content).toHaveAttribute("data-state", "open");
    expect(content).toHaveAttribute("data-side", "bottom");
    expect(content).toHaveAccessibleDescription("Pick a density.");
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger()).toHaveAttribute("aria-controls", content.id);
    expect(trigger()).toHaveAttribute("data-state", "open");
    expect(button("Compact")).toHaveFocus();

    const positioner = content.parentElement;
    expect(positioner).toHaveAttribute("data-slot", "positioner");
    expect(positioner?.style.position).toBe("fixed");
  });

  it("omits aria-labelledby when no title is rendered", async () => {
    const user = userEvent.setup();
    render(Example, { withTitle: false });
    await user.click(trigger());
    expect(dialog()).not.toHaveAttribute("aria-labelledby");
  });

  it.each(popoverSpec.keyboard)("$code on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    render(Example);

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
        button("Done").focus();
        await press(user, binding);
        expect(button("Outside")).toHaveFocus();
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
    render(Example);
    await user.click(trigger());
    await user.click(button("Outside"));
    expect(dialog()).toBeNull();
    expect(button("Outside")).toHaveFocus();
  });

  it("stays open on outside interaction when closeOnInteractOutside is false", async () => {
    const user = userEvent.setup();
    render(Example, { closeOnInteractOutside: false });
    await user.click(trigger());
    await user.click(button("Outside"));
    expect(dialog()).not.toBeNull();
  });

  it("closes from Popover.Close and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(Example, { onOpenChange });
    await user.click(trigger());
    await user.click(button("Done"));
    expect(dialog()).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("follows a controlled v-model:open", async () => {
    const user = userEvent.setup();
    const open = ref(false);
    render(
      defineComponent({
        setup() {
          return () => [
            h("span", { "data-testid": "state" }, open.value ? "open" : "closed"),
            h(Example, {
              open: open.value,
              "onUpdate:open": (next: boolean) => {
                open.value = next;
              },
            }),
          ];
        },
      }),
    );
    const state = () => document.querySelector('[data-testid="state"]');
    await user.click(trigger());
    await nextTick();
    expect(state()).toHaveTextContent("open");
    expect(dialog()).not.toBeNull();
    await user.keyboard("{Escape}");
    await nextTick();
    expect(state()).toHaveTextContent("closed");
    expect(dialog()).toBeNull();
  });

  it("renders the trigger as another tag through as", () => {
    render(
      defineComponent({
        setup() {
          return () =>
            h(Popover.Root, null, () =>
              h(Popover.Trigger, { as: "span", "data-testid": "custom" }, () => "Open"),
            );
        },
      }),
    );
    const custom = document.querySelector('[data-testid="custom"]');
    expect(custom?.tagName).toBe("SPAN");
    expect(custom).toHaveAttribute("data-slot", "trigger");
    expect(custom).toHaveAttribute("aria-haspopup", "dialog");
  });

  it("has no axe violations", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());
    expect(dialog()).not.toBeNull();
    await expectNoAxeViolations(document.body);
  });

  it("keeps content mounted until its exit animation finishes", async () => {
    const user = userEvent.setup();
    const animations = stubExitAnimation();
    try {
      render(Example);
      await user.click(trigger());
      const content = dialog();
      expect(content).toHaveAttribute("data-state", "open");

      await user.keyboard("{Escape}");
      await settle();
      expect(dialog()).toBe(content);
      expect(content).toHaveAttribute("data-state", "closed");
      expect(content?.parentElement).toHaveAttribute("data-state", "closed");
      expect(trigger()).toHaveAttribute("aria-expanded", "false");

      animations.finish();
      await vi.waitFor(() => expect(dialog()).toBeNull());
      expect(document.querySelector('[data-slot="positioner"]')).toBeNull();
    } finally {
      animations.restore();
    }
  });

  it("stays mounted when reopened during the exit animation", async () => {
    const user = userEvent.setup();
    const animations = stubExitAnimation();
    try {
      render(Example);
      await user.click(trigger());
      const content = dialog();
      await user.keyboard("{Escape}");
      await settle();
      expect(content).toHaveAttribute("data-state", "closed");

      await user.click(trigger());
      expect(dialog()).toBe(content);
      expect(content).toHaveAttribute("data-state", "open");

      animations.finish();
      await settle();
      expect(dialog()).toBe(content);
      expect(content).toHaveAttribute("data-state", "open");
    } finally {
      animations.restore();
    }
  });

  it("keeps content mounted while closed with forceMount", async () => {
    const user = userEvent.setup();
    render(Example, { forceMount: true });
    const content = dialog();
    expect(content).toHaveAttribute("data-state", "closed");

    await user.click(trigger());
    expect(dialog()).toBe(content);
    expect(content).toHaveAttribute("data-state", "open");

    await user.keyboard("{Escape}");
    expect(dialog()).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
  });

  it("starts its effects after mount when it is open from the start", async () => {
    const user = userEvent.setup();
    render(Example, { defaultOpen: true });
    await nextTick();

    // Focus moved into the content and the positioner was measured: both need the part refs,
    // which do not exist yet while `setup()` runs.
    expect(button("Compact")).toHaveFocus();
    expect(dialog()?.parentElement?.style.transform).toContain("translate3d");

    await user.keyboard("{Escape}");
    expect(dialog()).toBeNull();
  });

  it("renders on the server while open without touching the document", async () => {
    const html = await renderToString(createSSRApp(Example, { defaultOpen: true }));
    expect(html).toContain('data-slot="content"');
    expect(html).toContain('data-state="open"');
  });
});
