import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { machinePropKeys } from "@kimak/core";
import { sheetAnatomy, sheetSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { createSSRApp, defineComponent, h, nextTick, ref, type Component } from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DialogContent, DialogPortal, DialogRoot, DialogTrigger } from "../dialog/index.js";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPortal,
  SheetRoot,
  SheetTitle,
  SheetTrigger,
  useSheet,
} from "./index.js";

const Example = defineComponent({
  name: "SheetExample",
  inheritAttrs: false,
  props: {
    withTitle: { type: Boolean, default: true },
    forceMount: { type: Boolean, default: undefined },
  },
  setup(props, { attrs }) {
    return () => [
      h(SheetRoot, attrs, () => [
        h(SheetTrigger, null, () => "Open filters"),
        h(SheetPortal, null, () => [
          h(SheetOverlay, { forceMount: props.forceMount }),
          h(SheetContent, { forceMount: props.forceMount }, () => [
            h(SheetHeader, null, () => [
              props.withTitle ? h(SheetTitle, null, () => "Filters") : null,
              h(SheetDescription, null, () => "Narrow the results."),
            ]),
            h("input", { "aria-label": "Query" }),
            h(SheetFooter, null, () => [
              h(SheetClose, null, () => "Cancel"),
              h("button", { type: "button" }, "Apply"),
            ]),
          ]),
        ]),
      ]),
      h("button", { type: "button" }, "Outside"),
    ];
  },
});

let unmount: (() => void) | undefined;

function render(component: Component, props: Record<string, unknown> = {}) {
  const wrapper = mount(component, { props, attachTo: document.body });
  unmount = () => wrapper.unmount();
  return wrapper;
}

afterEach(() => {
  unmount?.();
  unmount = undefined;
  delete (Element.prototype as Partial<Element>).getAnimations;
});

function button(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("button")).find(
    (node) => node.textContent?.trim() === name,
  );
  if (!match) throw new Error(`No button named ${name}`);
  return match;
}

function field(label: string): HTMLElement {
  const match = document.querySelector<HTMLElement>(`[aria-label="${label}"]`);
  if (!match) throw new Error(`No element labelled ${label}`);
  return match;
}

// The trigger and the page around it are hidden from the accessibility tree while a modal sheet
// is open, so the tests find them by their text and not by role.
const trigger = () => button("Open filters");
const sheet = () => document.querySelector<HTMLElement>('[role="dialog"]');
const overlay = () => document.querySelector<HTMLElement>('[data-slot="overlay"]');
// The element the test app is mounted into: the page that turns inert while a modal is open.
const host = () => document.querySelector<HTMLElement>("[data-v-app]") as HTMLElement;

/**
 * Simulates a CSS exit animation: while it runs, `getAnimations` on a closing presence node
 * reports it, the way a `[data-state="closed"]` keyframe would.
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
      const closing = this.matches('[data-state="closed"]');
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

const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

describe("Sheet", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Sheet).toEqual({
      Root: SheetRoot,
      Trigger: SheetTrigger,
      Portal: SheetPortal,
      Overlay: SheetOverlay,
      Content: SheetContent,
      Header: SheetHeader,
      Title: SheetTitle,
      Description: SheetDescription,
      Footer: SheetFooter,
      Close: SheetClose,
    });
  });

  it("declares exactly the machine props from the spec", () => {
    expect(Object.keys(SheetRoot.props).sort()).toEqual([...machinePropKeys(sheetSpec)].sort());
  });

  it("throws when a part is used outside its root", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => mount(SheetTrigger)).toThrow("[kimak] Dialog parts must be wrapped in DialogRoot");
    warn.mockRestore();
  });

  it("does not mount overlay or content while closed", () => {
    render(Example);
    expect(trigger()).toHaveAttribute("data-scope", "sheet");
    expect(trigger()).toHaveAttribute("data-slot", "trigger");
    expect(trigger()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(sheet()).toBeNull();
    expect(overlay()).toBeNull();
  });

  it("emits the sheet scope on every part, with the slot of the part", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());

    for (const slot of sheetAnatomy.parts) {
      const part = document.querySelector(`[data-slot="${slot}"]`);
      expect(part, slot).not.toBeNull();
      expect(part, slot).toHaveAttribute("data-scope", "sheet");
    }
    expect(document.querySelector('[data-scope="dialog"]')).toBeNull();
  });

  it("writes no data-side: the side is look, written by the sugar", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());
    expect(document.querySelector("[data-side]")).toBeNull();
  });

  it("opens on click, wires aria, and moves focus into the content", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());

    const content = sheet() as HTMLElement;
    expect(content).toHaveAccessibleName("Filters");
    expect(content).toHaveAttribute("data-state", "open");
    expect(content).toHaveAttribute("aria-modal", "true");
    expect(content).toHaveAccessibleDescription("Narrow the results.");
    expect(overlay()).toHaveAttribute("data-state", "open");
    expect(trigger()).toHaveAttribute("aria-controls", content.id);
    expect(field("Query")).toHaveFocus();
  });

  it("omits aria-labelledby when no title is rendered", async () => {
    const user = userEvent.setup();
    render(Example, { withTitle: false });
    await user.click(trigger());
    expect(sheet()).not.toHaveAttribute("aria-labelledby");
  });

  it("omits aria-modal when modal is false", async () => {
    const user = userEvent.setup();
    render(Example, { modal: false });
    await user.click(trigger());
    expect(sheet()).not.toHaveAttribute("aria-modal");
  });

  it.each(sheetSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    render(Example);

    switch (binding.code) {
      case "Enter":
      case "Space": {
        trigger().focus();
        await press(user, binding);
        expect(sheet()).not.toBeNull();
        return;
      }
      case "Escape": {
        await user.click(trigger());
        expect(sheet()).not.toBeNull();
        await press(user, binding);
        expect(sheet()).toBeNull();
        expect(trigger()).toHaveFocus();
        return;
      }
      case "Tab": {
        await user.click(trigger());
        const first = field("Query");
        const last = button("Apply");
        if ("shift" in binding && binding.shift) {
          first.focus();
          await press(user, binding);
          expect(last).toHaveFocus();
        } else {
          last.focus();
          await press(user, binding);
          expect(first).toHaveFocus();
        }
        expect(sheet()).not.toBeNull();
        return;
      }
      default: {
        const exhaustive: never = binding;
        throw new Error(`Unhandled binding ${String(exhaustive)}`);
      }
    }
  });

  it("closes on a press on the overlay and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());
    await user.click(overlay() as Element);
    expect(sheet()).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("stays open on a press outside when closeOnInteractOutside is false", async () => {
    const user = userEvent.setup();
    render(Example, { closeOnInteractOutside: false });
    await user.click(trigger());
    await user.click(overlay() as Element);
    expect(sheet()).not.toBeNull();
  });

  it("closes from SheetClose and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(Example, { onOpenChange });
    await user.click(trigger());
    await user.click(button("Cancel"));
    expect(sheet()).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("starts open with defaultOpen", async () => {
    render(Example, { defaultOpen: true });
    await nextTick();
    expect(sheet()).toHaveAccessibleName("Filters");
    expect(field("Query")).toHaveFocus();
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
    expect(sheet()).not.toBeNull();
    await user.keyboard("{Escape}");
    await nextTick();
    expect(state()).toHaveTextContent("closed");
    expect(sheet()).toBeNull();
  });

  it("emits update:open and calls onOpenChange once per change", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    const onOpenChange = vi.fn();
    render(Example, { "onUpdate:open": onUpdate, onOpenChange });
    await user.click(trigger());
    await user.keyboard("{Escape}");
    expect(onUpdate.mock.calls).toEqual([[true], [false]]);
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("locks the page scroll and makes the page inert while open, and restores both on close", async () => {
    const user = userEvent.setup();
    render(Example);
    const container = host();
    await user.click(trigger());
    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(container).toHaveAttribute("inert");
    await user.keyboard("{Escape}");
    expect(document.documentElement.style.overflow).toBe("");
    expect(container).not.toHaveAttribute("inert");
  });

  it("merges as onto the content", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(SheetRoot, null, () => [
              h(SheetTrigger, null, () => "Open"),
              h(SheetPortal, null, () =>
                h(SheetContent, { as: "aside", "data-testid": "custom", "aria-label": "Custom" }),
              ),
            ]);
        },
      }),
    );
    await user.click(button("Open"));
    const custom = document.querySelector('[data-testid="custom"]');
    expect(custom?.tagName).toBe("ASIDE");
    expect(custom).toHaveAttribute("role", "dialog");
    expect(custom).toHaveAttribute("data-scope", "sheet");
  });

  it("forwards attributes, class, and slots through the wrappers untouched", async () => {
    render(
      defineComponent({
        setup() {
          return () =>
            h(SheetRoot, { defaultOpen: true }, () => [
              h(SheetTrigger, { class: "t", "data-extra": "1" }, () => "Open"),
              h(SheetPortal, null, () =>
                h(SheetContent, { class: "c", id: "mine", "aria-label": "Panel" }, () => [
                  h(SheetTitle, { as: "h3", class: "title" }, () => "Title"),
                  h(SheetClose, { class: "x" }, () => "Done"),
                ]),
              ),
            ]);
        },
      }),
    );
    await nextTick();
    expect(button("Open")).toHaveClass("t");
    expect(button("Open")).toHaveAttribute("data-extra", "1");
    expect(sheet()).toHaveClass("c");
    expect(sheet()).toHaveAttribute("id", "mine");
    expect(document.querySelector('[data-slot="title"]')?.tagName).toBe("H3");
    expect(button("Done")).toHaveClass("x");
  });

  it("keeps content mounted until its exit animation finishes", async () => {
    const user = userEvent.setup();
    const exit = stubExitAnimation();
    render(Example);
    await user.click(trigger());
    const content = sheet();

    await user.keyboard("{Escape}");
    await settle();
    expect(sheet()).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
    expect(overlay()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveFocus();

    exit.finish();
    await vi.waitFor(() => expect(sheet()).toBeNull());
    expect(overlay()).toBeNull();
  });

  it("keeps overlay and content mounted while closed with forceMount", async () => {
    const user = userEvent.setup();
    render(Example, { forceMount: true });
    await nextTick();
    const content = sheet();
    expect(content).toHaveAttribute("data-state", "closed");
    expect(overlay()).toHaveAttribute("data-state", "closed");

    await user.click(trigger());
    expect(content).toHaveAttribute("data-state", "open");
    await user.keyboard("{Escape}");
    expect(sheet()).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
  });

  it("opens a plain dialog from inside a sheet, and the sheet from inside a plain dialog", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(SheetRoot, null, () => [
              h(SheetTrigger, null, () => "Open sheet"),
              h(SheetPortal, null, () =>
                h(SheetContent, { "aria-label": "Outer sheet" }, () =>
                  h(DialogRoot, null, () => [
                    h(DialogTrigger, null, () => "Open dialog"),
                    h(DialogPortal, null, () =>
                      h(DialogContent, { "aria-label": "Inner dialog" }, () =>
                        h(SheetRoot, null, () => [
                          h(SheetTrigger, null, () => "Open nested sheet"),
                          h(SheetPortal, null, () =>
                            h(SheetContent, { "aria-label": "Nested sheet" }),
                          ),
                        ]),
                      ),
                    ),
                  ]),
                ),
              ),
            ]);
        },
      }),
    );
    await user.click(button("Open sheet"));
    await user.click(button("Open dialog"));
    await user.click(button("Open nested sheet"));

    expect(field("Outer sheet")).toHaveAttribute("data-scope", "sheet");
    expect(field("Inner dialog")).toHaveAttribute("data-scope", "dialog");
    expect(field("Nested sheet")).toHaveAttribute("data-scope", "sheet");

    await user.keyboard("{Escape}");
    expect(document.querySelector('[aria-label="Nested sheet"]')).toBeNull();
    expect(field("Inner dialog")).toBeInTheDocument();
    expect(button("Open nested sheet")).toHaveFocus();
  });

  it("re-renders useSheet consumers when the sheet opens", async () => {
    const user = userEvent.setup();
    const State = defineComponent({
      setup() {
        const getSheet = useSheet();
        return () => h("span", { "data-testid": "state" }, getSheet().open ? "open" : "closed");
      },
    });
    render(
      defineComponent({
        setup() {
          return () =>
            h(SheetRoot, null, () => [h(SheetTrigger, null, () => "Open filters"), h(State)]);
        },
      }),
    );
    const state = () => document.querySelector('[data-testid="state"]');
    expect(state()).toHaveTextContent("closed");
    await user.click(trigger());
    expect(state()).toHaveTextContent("open");
  });

  it("renders on the server while open without touching the document", async () => {
    vi.stubGlobal("document", undefined);
    let html: string;
    try {
      html = await renderToString(createSSRApp(Example, { defaultOpen: true }));
    } finally {
      vi.unstubAllGlobals();
    }
    expect(html).toContain('data-scope="sheet"');
    expect(html).toContain('data-slot="trigger"');
    expect(html).toContain('aria-expanded="true"');
    // The portal renders nothing on the server, so the markup matches the first client render.
    expect(html).not.toContain('data-slot="content"');
  });

  it("has no axe violations while open", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());
    expect(sheet()).not.toBeNull();
    await expectNoAxeViolations(document.body);
  });

  it("has no axe violations while closed", async () => {
    render(Example);
    expect(sheet()).toBeNull();
    await expectNoAxeViolations(host());
  });
});
