import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { machinePropKeys, type DialogVariant } from "@kimak/core";
import { createAnatomy, dialogAnatomy, dialogSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { createSSRApp, defineComponent, h, nextTick, ref, type Component } from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Portal } from "../portal.js";
import {
  PopoverContent,
  PopoverPositioner,
  PopoverRoot,
  PopoverTrigger,
} from "../popover/index.js";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  useDialog,
  useDialogVariant,
} from "./index.js";

const Example = defineComponent({
  name: "DialogExample",
  inheritAttrs: false,
  props: {
    withTitle: { type: Boolean, default: true },
    forceMount: { type: Boolean, default: undefined },
  },
  setup(props, { attrs }) {
    return () => [
      h(DialogRoot, attrs, () => [
        h(DialogTrigger, null, () => "Edit profile"),
        h(DialogPortal, null, () => [
          h(DialogOverlay, { forceMount: props.forceMount }),
          h(DialogContent, { forceMount: props.forceMount }, () => [
            h(DialogHeader, null, () => [
              props.withTitle ? h(DialogTitle, null, () => "Profile") : null,
              h(DialogDescription, null, () => "Change your name."),
            ]),
            h("input", { "aria-label": "Name" }),
            h(DialogFooter, null, () => [
              h(DialogClose, null, () => "Cancel"),
              h("button", { type: "button" }, "Save"),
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

// A press on the trigger and the page it sits in are hidden from the accessibility tree while a
// modal dialog is open, so the tests find them by their text and not by role.
const trigger = () => button("Edit profile");
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]');
const dialogs = () => document.querySelectorAll<HTMLElement>('[role="dialog"]');
const overlay = () => document.querySelector<HTMLElement>('[data-slot="overlay"]');
// The element the test app is mounted into: the page that turns inert while a modal dialog is open.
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

describe("Dialog", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Dialog).toEqual({
      Root: DialogRoot,
      Trigger: DialogTrigger,
      Portal: DialogPortal,
      Overlay: DialogOverlay,
      Content: DialogContent,
      Header: DialogHeader,
      Title: DialogTitle,
      Description: DialogDescription,
      Footer: DialogFooter,
      Close: DialogClose,
    });
  });

  it("declares every machine prop from the spec", () => {
    expect(Object.keys(DialogRoot.props)).toEqual(
      expect.arrayContaining([...machinePropKeys(dialogSpec)]),
    );
  });

  it("throws when a part is used outside its root", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => mount(DialogTrigger)).toThrow(
      "[kimak] Dialog parts must be wrapped in DialogRoot",
    );
    warn.mockRestore();
  });

  it("does not mount overlay or content while closed", () => {
    render(Example);
    expect(trigger()).toHaveAttribute("data-scope", "dialog");
    expect(trigger()).toHaveAttribute("data-slot", "trigger");
    expect(trigger()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).not.toHaveAttribute("aria-controls");
    expect(dialog()).toBeNull();
    expect(overlay()).toBeNull();
  });

  it("opens on click, wires aria, and moves focus into the content", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());

    const content = dialog() as HTMLElement;
    expect(content).toHaveAccessibleName("Profile");
    expect(content).toHaveAttribute("data-state", "open");
    expect(content).toHaveAttribute("aria-modal", "true");
    expect(content).toHaveAccessibleDescription("Change your name.");
    expect(overlay()).toHaveAttribute("data-state", "open");
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger()).toHaveAttribute("aria-controls", content.id);
    expect(trigger()).toHaveAttribute("data-state", "open");
    expect(field("Name")).toHaveFocus();
    expect(content.querySelector('[data-slot="header"]')).not.toBeNull();
    expect(content.querySelector('[data-slot="footer"]')).not.toBeNull();
  });

  it("omits aria-labelledby when no title is rendered", async () => {
    const user = userEvent.setup();
    render(Example, { withTitle: false });
    await user.click(trigger());
    expect(dialog()).not.toHaveAttribute("aria-labelledby");
  });

  it("omits aria-modal when modal is false", async () => {
    const user = userEvent.setup();
    render(Example, { modal: false });
    await user.click(trigger());
    expect(dialog()).not.toHaveAttribute("aria-modal");
  });

  it.each(dialogSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    render(Example);

    switch (binding.code) {
      case "Enter":
      case "Space": {
        trigger().focus();
        await press(user, binding);
        expect(dialog()).not.toBeNull();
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
        const first = field("Name");
        const last = button("Save");
        if ("shift" in binding && binding.shift) {
          first.focus();
          await press(user, binding);
          expect(last).toHaveFocus();
        } else {
          last.focus();
          await press(user, binding);
          expect(first).toHaveFocus();
        }
        expect(dialog()).not.toBeNull();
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
    expect(dialog()).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("stays open on a press outside when closeOnInteractOutside is false", async () => {
    const user = userEvent.setup();
    render(Example, { closeOnInteractOutside: false });
    await user.click(trigger());
    await user.click(overlay() as Element);
    expect(dialog()).not.toBeNull();
  });

  it("stays open on Escape when closeOnEscape is false", async () => {
    const user = userEvent.setup();
    render(Example, { closeOnEscape: false });
    await user.click(trigger());
    await user.keyboard("{Escape}");
    expect(dialog()).not.toBeNull();
  });

  it("closes from DialogClose and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(Example, { onOpenChange });
    await user.click(trigger());
    await user.click(button("Cancel"));
    expect(dialog()).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("starts open with defaultOpen", async () => {
    render(Example, { defaultOpen: true });
    await nextTick();
    expect(dialog()).toHaveAccessibleName("Profile");
    expect(field("Name")).toHaveFocus();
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

  it("only requests a change while controlled", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(Example, { open: false, onOpenChange });
    await user.click(trigger());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(dialog()).toBeNull();
  });

  it("moves focus to initialFocus and returns it to finalFocus", async () => {
    const user = userEvent.setup();
    render(Example, {
      initialFocus: () => button("Save"),
      finalFocus: () => button("Outside"),
    });
    await user.click(trigger());
    expect(button("Save")).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(button("Outside")).toHaveFocus();
  });

  it("locks the page scroll and makes the page inert while open, and restores both on close", async () => {
    const user = userEvent.setup();
    render(Example);
    const container = host();
    await user.click(trigger());

    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(container).toHaveAttribute("inert");
    expect(container).toHaveAttribute("aria-hidden", "true");
    expect(overlay()).toHaveAttribute("inert");
    expect(dialog()).not.toHaveAttribute("inert");

    await user.keyboard("{Escape}");
    expect(document.documentElement.style.overflow).toBe("");
    expect(container).not.toHaveAttribute("inert");
    expect(container).not.toHaveAttribute("aria-hidden");
  });

  it("renders no overlay while the dialog is not modal", async () => {
    const user = userEvent.setup();
    const wrapper = render(Example, { modal: false });
    await user.click(trigger());
    expect(dialog()).not.toBeNull();
    expect(overlay()).toBeNull();

    // The overlay follows the live prop, so it appears once the dialog turns modal.
    await wrapper.setProps({ modal: true });
    expect(overlay()).not.toBeNull();
  });

  it("renders no overlay for a non-modal dialog even with forceMount", async () => {
    render(Example, { modal: false, forceMount: true });
    await nextTick();
    expect(dialog()).not.toBeNull();
    expect(overlay()).toBeNull();
  });

  it("closes on a press on the page behind a non-modal dialog and the press reaches the element", async () => {
    const user = userEvent.setup();
    render(Example, { modal: false });
    const onOutsideClick = vi.fn();
    const outside = button("Outside");
    outside.addEventListener("click", onOutsideClick);

    await user.click(trigger());
    expect(dialog()).not.toBeNull();
    await user.click(outside);

    expect(dialog()).toBeNull();
    expect(onOutsideClick).toHaveBeenCalledTimes(1);
  });

  it("does not lock, hide, or trap anything while not modal", async () => {
    const user = userEvent.setup();
    render(Example, { modal: false });
    const container = host();
    await user.click(trigger());

    expect(document.documentElement.style.overflow).toBe("");
    expect(container).not.toHaveAttribute("inert");
    button("Save").focus();
    await user.tab();
    expect(dialog()?.contains(document.activeElement)).toBe(false);
  });

  it("merges as onto the trigger", () => {
    render(
      defineComponent({
        setup() {
          return () =>
            h(DialogRoot, null, () =>
              h(DialogTrigger, { as: "span", "data-testid": "custom" }, () => "Open"),
            );
        },
      }),
    );
    const custom = document.querySelector('[data-testid="custom"]');
    expect(custom?.tagName).toBe("SPAN");
    expect(custom).toHaveAttribute("data-slot", "trigger");
    expect(custom).toHaveAttribute("aria-haspopup", "dialog");
  });

  it("merges as onto the content", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(DialogRoot, null, () => [
              h(DialogTrigger, null, () => "Open"),
              h(DialogPortal, null, () =>
                h(DialogContent, {
                  as: "section",
                  "data-testid": "custom",
                  "aria-label": "Custom",
                }),
              ),
            ]);
        },
      }),
    );
    await user.click(button("Open"));
    const custom = document.querySelector('[data-testid="custom"]');
    expect(custom?.tagName).toBe("SECTION");
    expect(custom).toHaveAttribute("role", "dialog");
    expect(custom).toHaveAttribute("data-slot", "content");
  });

  it("keeps content mounted until its exit animation finishes", async () => {
    const user = userEvent.setup();
    const exit = stubExitAnimation();
    render(Example);
    const container = host();
    await user.click(trigger());
    const content = dialog();

    await user.keyboard("{Escape}");
    await settle();
    expect(dialog()).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
    expect(overlay()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    // The page is usable again while the exit animation plays.
    expect(trigger()).toHaveFocus();
    expect(container).not.toHaveAttribute("inert");
    expect(document.documentElement.style.overflow).toBe("");

    exit.finish();
    await vi.waitFor(() => expect(dialog()).toBeNull());
    expect(overlay()).toBeNull();
  });

  it("stays mounted when reopened during the exit animation", async () => {
    const user = userEvent.setup();
    const exit = stubExitAnimation();
    render(Example);
    await user.click(trigger());
    const content = dialog();

    await user.keyboard("{Escape}");
    await settle();
    expect(content).toHaveAttribute("data-state", "closed");
    await user.click(trigger());
    expect(dialog()).toBe(content);
    expect(content).toHaveAttribute("data-state", "open");

    exit.finish();
    await settle();
    expect(dialog()).toBe(content);
    expect(content).toHaveAttribute("data-state", "open");
  });

  it("keeps overlay and content mounted while closed with forceMount", async () => {
    const user = userEvent.setup();
    render(Example, { forceMount: true });
    await nextTick();
    const content = dialog();
    expect(content).toHaveAttribute("data-state", "closed");
    expect(overlay()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger());
    expect(content).toHaveAttribute("data-state", "open");
    await user.keyboard("{Escape}");
    expect(dialog()).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
  });

  it("renders overlay and content into a portal on document.body", async () => {
    const user = userEvent.setup();
    render(Example);
    const container = host();
    await user.click(trigger());
    const content = dialog() as HTMLElement;
    expect(container.contains(content)).toBe(false);
    expect(content.parentElement).toBe(document.body);
    expect(overlay()?.parentElement).toBe(document.body);
  });

  it("closes only the inner dialog of a nested dialog and returns focus level by level", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(DialogRoot, null, () => [
              h(DialogTrigger, null, () => "Open outer"),
              h(DialogPortal, null, () => [
                h(DialogOverlay),
                h(DialogContent, { "aria-label": "Outer" }, () =>
                  h(DialogRoot, null, () => [
                    h(DialogTrigger, null, () => "Open inner"),
                    h(DialogPortal, null, () => [
                      h(DialogOverlay),
                      h(DialogContent, { "aria-label": "Inner" }, () =>
                        h("button", { type: "button" }, "Inner action"),
                      ),
                    ]),
                  ]),
                ),
              ]),
            ]);
        },
      }),
    );
    const named = (name: string) =>
      Array.from(dialogs()).find((node) => node.getAttribute("aria-label") === name) ?? null;

    await user.click(button("Open outer"));
    await user.click(button("Open inner"));
    expect(dialogs()).toHaveLength(2);
    expect(button("Inner action")).toHaveFocus();
    expect(document.documentElement.style.overflow).toBe("hidden");

    await user.click(button("Inner action"));
    expect(dialogs()).toHaveLength(2);

    await user.keyboard("{Escape}");
    expect(named("Inner")).toBeNull();
    expect(named("Outer")).not.toBeNull();
    expect(button("Open inner")).toHaveFocus();
    expect(document.documentElement.style.overflow).toBe("hidden");

    await user.keyboard("{Escape}");
    expect(dialog()).toBeNull();
    expect(button("Open outer")).toHaveFocus();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("keeps a popover inside a dialog usable and closes only the popover on Escape", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(DialogRoot, null, () => [
              h(DialogTrigger, null, () => "Open dialog"),
              h(DialogPortal, null, () =>
                h(DialogContent, { "aria-label": "Settings" }, () =>
                  h(PopoverRoot, null, () => [
                    h(PopoverTrigger, null, () => "Density"),
                    h(Portal, null, () =>
                      h(PopoverPositioner, null, () =>
                        h(PopoverContent, { "aria-label": "Density options" }, () =>
                          h("button", { type: "button" }, "Compact"),
                        ),
                      ),
                    ),
                  ]),
                ),
              ),
            ]);
        },
      }),
    );
    const named = (name: string) =>
      Array.from(dialogs()).find((node) => node.getAttribute("aria-label") === name) ?? null;

    await user.click(button("Open dialog"));
    await user.click(button("Density"));
    const compact = button("Compact");
    expect(compact).toHaveFocus();

    // A press inside the popover is not a press outside the dialog.
    await user.click(compact);
    expect(named("Settings")).not.toBeNull();
    expect(named("Density options")).not.toBeNull();

    await user.keyboard("{Escape}");
    expect(named("Density options")).toBeNull();
    expect(named("Settings")).not.toBeNull();
    expect(button("Density")).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(dialog()).toBeNull();
    expect(button("Open dialog")).toHaveFocus();
  });

  it("updates a part that does not re-render with its parent when a controlled prop changes", async () => {
    const user = userEvent.setup();
    // Never re-renders for a reason of its own: no props, no state.
    const StaticTrigger = defineComponent({
      setup() {
        return () => h(DialogTrigger, null, () => "Edit profile");
      },
    });
    const Controlled = defineComponent({
      setup() {
        const open = ref(false);
        return () => [
          h("button", { type: "button", onClick: () => (open.value = !open.value) }, "External"),
          h(
            DialogRoot,
            { open: open.value, onOpenChange: (next: boolean) => (open.value = next) },
            () => h(StaticTrigger),
          ),
        ];
      },
    });
    render(Controlled);
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    await user.click(button("External"));
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger()).toHaveAttribute("data-state", "open");
  });

  it("re-renders useDialog consumers when the dialog opens", async () => {
    const user = userEvent.setup();
    const State = defineComponent({
      setup() {
        const getDialog = useDialog();
        return () => h("span", { "data-testid": "state" }, getDialog().open ? "open" : "closed");
      },
    });
    render(
      defineComponent({
        setup() {
          return () =>
            h(DialogRoot, null, () => [h(DialogTrigger, null, () => "Edit profile"), h(State)]);
        },
      }),
    );
    const state = () => document.querySelector('[data-testid="state"]');
    expect(state()).toHaveTextContent("closed");
    await user.click(trigger());
    expect(state()).toHaveTextContent("open");
  });

  it("starts its effects after mount when it is open from the start", async () => {
    const user = userEvent.setup();
    render(Example, { defaultOpen: true });
    await nextTick();

    // Focus moved into the content and the page was locked: both need the part refs, which do
    // not exist yet while `setup()` runs.
    expect(field("Name")).toHaveFocus();
    expect(document.documentElement.style.overflow).toBe("hidden");

    await user.keyboard("{Escape}");
    expect(dialog()).toBeNull();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("renders on the server while open without touching the document", async () => {
    const InlineContent = defineComponent({
      setup() {
        return () =>
          h(DialogRoot, { defaultOpen: true }, () => [
            h(DialogTrigger, null, () => "Edit profile"),
            h(DialogContent, { "aria-label": "Inline" }, () => "Body"),
          ]);
      },
    });
    vi.stubGlobal("document", undefined);
    let html: string;
    let portalled: string;
    try {
      html = await renderToString(createSSRApp(InlineContent));
      portalled = await renderToString(createSSRApp(Example, { defaultOpen: true }));
    } finally {
      vi.unstubAllGlobals();
    }
    expect(html).toContain('data-slot="content"');
    expect(html).toContain('data-state="open"');
    expect(html).toContain('aria-expanded="true"');
    // The portal renders nothing on the server, so the markup matches the first client render.
    expect(portalled).toContain('data-slot="trigger"');
    expect(portalled).not.toContain('data-slot="content"');
  });

  it("has no axe violations while open", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());
    expect(dialog()).not.toBeNull();
    await expectNoAxeViolations(document.body);
  });

  it("has no axe violations while closed", async () => {
    render(Example);
    expect(dialog()).toBeNull();
    await expectNoAxeViolations(host());
  });
});

describe("Dialog variant", () => {
  const noteAnatomy = createAnatomy("note-dialog", [...dialogAnatomy.parts, "ok"] as const);
  const noteVariant: DialogVariant = {
    anatomy: noteAnatomy,
    role: "alertdialog",
    defaults: { closeOnInteractOutside: false },
  };

  const VariantExample = defineComponent({
    name: "VariantExample",
    inheritAttrs: false,
    setup(_props, { attrs }) {
      return () =>
        h(DialogRoot, { variant: noteVariant, ...attrs }, () => [
          h(DialogTrigger, null, () => "Edit profile"),
          h(DialogPortal, null, () => [
            h(DialogOverlay),
            h(DialogContent, null, () => [
              h(DialogHeader, null, () => [
                h(DialogTitle, null, () => "Profile"),
                h(DialogDescription, null, () => "Change your name."),
              ]),
              h(DialogFooter, null, () => h(DialogClose, null, () => "Cancel")),
            ]),
          ]),
        ]);
    },
  });

  const alertDialog = () => document.querySelector<HTMLElement>('[role="alertdialog"]');

  it("emits the scope and the role of the variant on every part", async () => {
    const user = userEvent.setup();
    render(VariantExample);
    await user.click(trigger());

    const content = alertDialog() as HTMLElement;
    expect(content).toHaveAccessibleName("Profile");
    expect(content).toHaveAttribute("aria-modal", "true");
    expect(content).toHaveAccessibleDescription("Change your name.");
    for (const slot of dialogAnatomy.parts) {
      const part = document.querySelector(`[data-slot="${slot}"]`);
      expect(part, slot).toHaveAttribute("data-scope", "note-dialog");
    }
    expect(document.querySelector('[data-scope="dialog"]')).toBeNull();
    expect(trigger()).toHaveAttribute("aria-controls", content.id);
  });

  it("applies the defaults of the variant and still lets a prop override them", async () => {
    const user = userEvent.setup();
    render(VariantExample);
    await user.click(trigger());
    await user.click(overlay() as Element);
    expect(alertDialog()).not.toBeNull();
    unmount?.();

    render(VariantExample, { closeOnInteractOutside: true });
    await user.click(trigger());
    await user.click(overlay() as Element);
    expect(alertDialog()).toBeNull();
  });

  it("keeps the dialog effects running across re-renders of the content", async () => {
    const user = userEvent.setup();
    const Counter = defineComponent({
      setup() {
        const count = ref(0);
        return () =>
          h(DialogRoot, { variant: noteVariant, defaultOpen: true }, () =>
            h(DialogPortal, null, () =>
              h(DialogContent, { "aria-label": "Counter" }, () =>
                h(
                  "button",
                  { type: "button", onClick: () => (count.value += 1) },
                  `Count ${count.value}`,
                ),
              ),
            ),
          );
      },
    });
    render(Counter);
    await nextTick();
    await user.click(button("Count 0"));
    await user.click(button("Count 1"));
    // Restarted effects would unlock and lock the scroll again; the lock must have held.
    expect(document.documentElement.style.overflow).toBe("hidden");
    await user.keyboard("{Escape}");
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("reads the variant through useDialogVariant, and the plain dialog elsewhere", () => {
    const Probe = defineComponent({
      setup() {
        const getVariant = useDialogVariant();
        return () => h("span", { "data-testid": "role" }, getVariant().role);
      },
    });
    const role = () => document.querySelector('[data-testid="role"]');
    render(
      defineComponent({
        setup: () => () => h(DialogRoot, { variant: noteVariant }, () => h(Probe)),
      }),
    );
    expect(role()).toHaveTextContent("alertdialog");
    unmount?.();

    render(defineComponent({ setup: () => () => h(DialogRoot, null, () => h(Probe)) }));
    expect(role()).toHaveTextContent("dialog");
  });

  it("emits the dialog scope and role when no variant is given", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());
    expect(dialog()).toHaveAttribute("data-scope", "dialog");
    expect(document.querySelector('[data-slot="close"]')).toHaveAttribute("data-scope", "dialog");
    expect(alertDialog()).toBeNull();
  });

  it("gives a nested dialog its own variant", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(DialogRoot, { variant: noteVariant }, () => [
              h(DialogTrigger, null, () => "Open outer"),
              h(DialogPortal, null, () =>
                h(DialogContent, { "aria-label": "Outer" }, () =>
                  h(DialogRoot, null, () => [
                    h(DialogTrigger, null, () => "Open inner"),
                    h(DialogPortal, null, () => h(DialogContent, { "aria-label": "Inner" })),
                  ]),
                ),
              ),
            ]);
        },
      }),
    );
    await user.click(button("Open outer"));
    await user.click(button("Open inner"));
    const outer = document.querySelector('[aria-label="Outer"]');
    expect(outer).toHaveAttribute("data-scope", "note-dialog");
    expect(outer).toHaveAttribute("role", "alertdialog");
    expect(document.querySelector('[aria-label="Inner"]')).toHaveAttribute("data-scope", "dialog");
    expect(document.querySelector('[aria-label="Inner"]')).toHaveAttribute("role", "dialog");
  });
});
