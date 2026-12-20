import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { machinePropKeys } from "@kimak/core";
import { alertDialogAnatomy, alertDialogSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { createSSRApp, defineComponent, h, nextTick, ref, type Component } from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DialogContent, DialogPortal, DialogRoot, DialogTrigger } from "../dialog/index.js";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
  useAlertDialog,
} from "./index.js";

const Example = defineComponent({
  name: "AlertDialogExample",
  inheritAttrs: false,
  props: {
    withTitle: { type: Boolean, default: true },
    forceMount: { type: Boolean, default: undefined },
    onAction: Function,
  },
  setup(props, { attrs }) {
    return () => [
      h(AlertDialogRoot, attrs, () => [
        h(AlertDialogTrigger, null, () => "Delete account"),
        h(AlertDialogPortal, null, () => [
          h(AlertDialogOverlay, { forceMount: props.forceMount }),
          h(AlertDialogContent, { forceMount: props.forceMount }, () => [
            h(AlertDialogHeader, null, () => [
              props.withTitle ? h(AlertDialogTitle, null, () => "Are you sure?") : null,
              h(AlertDialogDescription, null, () => "This cannot be undone."),
            ]),
            h(AlertDialogFooter, null, () => [
              h(AlertDialogCancel, null, () => "Keep"),
              h(AlertDialogAction, { onClick: props.onAction }, () => "Delete"),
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

// The trigger and the page around it are hidden from the accessibility tree while a modal dialog
// is open, so the tests find them by their text and not by role.
const trigger = () => button("Delete account");
const alertDialog = () => document.querySelector<HTMLElement>('[role="alertdialog"]');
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

describe("AlertDialog", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(AlertDialog).toEqual({
      Root: AlertDialogRoot,
      Trigger: AlertDialogTrigger,
      Portal: AlertDialogPortal,
      Overlay: AlertDialogOverlay,
      Content: AlertDialogContent,
      Header: AlertDialogHeader,
      Title: AlertDialogTitle,
      Description: AlertDialogDescription,
      Footer: AlertDialogFooter,
      Action: AlertDialogAction,
      Cancel: AlertDialogCancel,
    });
  });

  it("declares exactly the machine props from the spec", () => {
    expect(Object.keys(AlertDialogRoot.props).sort()).toEqual(
      [...machinePropKeys(alertDialogSpec)].sort(),
    );
    expect(Object.keys(AlertDialogRoot.props)).not.toContain("modal");
  });

  it("throws when a part is used outside its root", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => mount(AlertDialogTrigger)).toThrow(
      "[kimak] Dialog parts must be wrapped in DialogRoot",
    );
    expect(() => mount(AlertDialogAction)).toThrow(
      "[kimak] Dialog parts must be wrapped in DialogRoot",
    );
    warn.mockRestore();
  });

  it("does not mount overlay or content while closed", () => {
    render(Example);
    expect(trigger()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).not.toHaveAttribute("aria-controls");
    expect(alertDialog()).toBeNull();
    expect(overlay()).toBeNull();
  });

  it("emits the alert-dialog scope on every part, with the slot of the part", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());

    for (const slot of alertDialogAnatomy.parts) {
      const part = document.querySelector(`[data-slot="${slot}"]`);
      expect(part, slot).not.toBeNull();
      expect(part, slot).toHaveAttribute("data-scope", "alert-dialog");
    }
    expect(document.querySelector('[data-slot="close"]')).toBeNull();
    expect(document.querySelector('[data-scope="dialog"]')).toBeNull();
  });

  it("opens on click, wires aria, and gives the content the alertdialog role", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());

    const content = alertDialog() as HTMLElement;
    expect(content).toHaveAccessibleName("Are you sure?");
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(content).toHaveAttribute("data-state", "open");
    expect(content).toHaveAttribute("aria-modal", "true");
    expect(content).toHaveAccessibleDescription("This cannot be undone.");
    expect(overlay()).toHaveAttribute("data-state", "open");
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger()).toHaveAttribute("aria-controls", content.id);
  });

  it("moves focus to the cancel button, the least destructive action", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());
    expect(button("Keep")).toHaveFocus();
  });

  it("names the cancel and the action buttons after their parts", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());
    const cancel = button("Keep");
    const action = button("Delete");
    expect(cancel).toHaveAttribute("data-slot", "cancel");
    expect(cancel).toHaveAttribute("type", "button");
    expect(action).toHaveAttribute("data-slot", "action");
    expect(action).toHaveAttribute("type", "button");
    expect(cancel.id).toMatch(/:cancel$/);
    expect(action.id).toMatch(/:action$/);
  });

  it("omits aria-labelledby when no title is rendered", async () => {
    const user = userEvent.setup();
    render(Example, { withTitle: false });
    await user.click(trigger());
    expect(alertDialog()).not.toHaveAttribute("aria-labelledby");
  });

  it("has no modal prop: a modal passed from untyped code is ignored", async () => {
    const user = userEvent.setup();
    render(Example, { modal: false });
    await user.click(trigger());
    expect(alertDialog()).toHaveAttribute("aria-modal", "true");
    expect(host()).toHaveAttribute("inert");
    expect(document.documentElement.style.overflow).toBe("hidden");
  });

  it.each(alertDialogSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    render(Example);

    switch (binding.code) {
      case "Enter":
      case "Space": {
        trigger().focus();
        await press(user, binding);
        expect(alertDialog()).not.toBeNull();
        expect(button("Keep")).toHaveFocus();
        return;
      }
      case "Escape": {
        await user.click(trigger());
        expect(alertDialog()).not.toBeNull();
        await press(user, binding);
        expect(alertDialog()).toBeNull();
        expect(trigger()).toHaveFocus();
        return;
      }
      case "Tab": {
        await user.click(trigger());
        const first = button("Keep");
        const last = button("Delete");
        if ("shift" in binding && binding.shift) {
          first.focus();
          await press(user, binding);
          expect(last).toHaveFocus();
        } else {
          last.focus();
          await press(user, binding);
          expect(first).toHaveFocus();
        }
        expect(alertDialog()).not.toBeNull();
        return;
      }
      default: {
        const exhaustive: never = binding;
        throw new Error(`Unhandled binding ${String(exhaustive)}`);
      }
    }
  });

  it("stays open on a press on the overlay", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());
    await user.click(overlay() as Element);
    expect(alertDialog()).not.toBeNull();
  });

  it("closes on a press outside when closeOnInteractOutside is true", async () => {
    const user = userEvent.setup();
    render(Example, { closeOnInteractOutside: true });
    await user.click(trigger());
    await user.click(overlay() as Element);
    expect(alertDialog()).toBeNull();
  });

  it("stays open on Escape when closeOnEscape is false", async () => {
    const user = userEvent.setup();
    render(Example, { closeOnEscape: false });
    await user.click(trigger());
    await user.keyboard("{Escape}");
    expect(alertDialog()).not.toBeNull();
  });

  it("closes from AlertDialogCancel and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const onAction = vi.fn();
    render(Example, { onOpenChange, onAction });
    await user.click(trigger());
    await user.click(button("Keep"));
    expect(alertDialog()).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    expect(onAction).not.toHaveBeenCalled();
  });

  it("closes from AlertDialogAction, runs its onClick, and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const onAction = vi.fn();
    render(Example, { onOpenChange, onAction });
    await user.click(trigger());
    await user.click(button("Delete"));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(alertDialog()).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("starts open with defaultOpen", async () => {
    render(Example, { defaultOpen: true });
    await nextTick();
    expect(alertDialog()).toHaveAccessibleName("Are you sure?");
    expect(button("Keep")).toHaveFocus();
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
    expect(alertDialog()).not.toBeNull();
    await user.keyboard("{Escape}");
    await nextTick();
    expect(state()).toHaveTextContent("closed");
    expect(alertDialog()).toBeNull();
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

  it("stays open after the action while the controlled parent keeps open", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(Example, { open: true, onOpenChange });
    await nextTick();
    await user.click(button("Delete"));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(alertDialog()).not.toBeNull();
  });

  it("moves focus to initialFocus instead of the cancel button", async () => {
    const user = userEvent.setup();
    render(Example, { initialFocus: () => button("Delete") });
    await user.click(trigger());
    expect(button("Delete")).toHaveFocus();
  });

  it("merges as onto the action", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(AlertDialogRoot, { defaultOpen: true }, () =>
              h(AlertDialogPortal, null, () =>
                h(AlertDialogContent, { "aria-label": "Confirm" }, () => [
                  h(AlertDialogCancel, null, () => "Keep"),
                  h(
                    AlertDialogAction,
                    { as: "a", href: "#delete", "data-testid": "custom" },
                    () => "Delete",
                  ),
                ]),
              ),
            );
        },
      }),
    );
    await nextTick();
    const custom = document.querySelector('[data-testid="custom"]') as HTMLElement;
    expect(custom.tagName).toBe("A");
    expect(custom).toHaveAttribute("data-slot", "action");
    await user.click(custom);
    expect(alertDialog()).toBeNull();
  });

  it("merges as onto the content", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(AlertDialogRoot, null, () => [
              h(AlertDialogTrigger, null, () => "Open"),
              h(AlertDialogPortal, null, () =>
                h(AlertDialogContent, {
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
    expect(custom).toHaveAttribute("role", "alertdialog");
    expect(custom).toHaveAttribute("data-slot", "content");
  });

  it("forwards attributes, class, and slots through the wrappers untouched", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(AlertDialogRoot, { defaultOpen: true }, () => [
              h(AlertDialogTrigger, { class: "t", "data-extra": "1" }, () => "Open"),
              h(AlertDialogPortal, null, () =>
                h(AlertDialogContent, { class: "c", id: "mine", "aria-label": "Confirm" }, () => [
                  h(AlertDialogTitle, { as: "h3", class: "title" }, () => "Title"),
                  h(AlertDialogCancel, { class: "no" }, () => "Keep"),
                ]),
              ),
            ]);
        },
      }),
    );
    await nextTick();
    expect(button("Open")).toHaveClass("t");
    expect(button("Open")).toHaveAttribute("data-extra", "1");
    expect(alertDialog()).toHaveClass("c");
    expect(alertDialog()).toHaveAttribute("id", "mine");
    expect(document.querySelector('[data-slot="title"]')?.tagName).toBe("H3");
    expect(button("Keep")).toHaveClass("no");
    await user.keyboard("{Escape}");
    expect(alertDialog()).toBeNull();
  });

  it("keeps content mounted until its exit animation finishes", async () => {
    const user = userEvent.setup();
    const exit = stubExitAnimation();
    render(Example);
    const container = host();
    await user.click(trigger());
    const content = alertDialog();

    await user.keyboard("{Escape}");
    await settle();
    expect(alertDialog()).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
    expect(overlay()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveFocus();
    expect(container).not.toHaveAttribute("inert");
    expect(document.documentElement.style.overflow).toBe("");

    exit.finish();
    await vi.waitFor(() => expect(alertDialog()).toBeNull());
    expect(overlay()).toBeNull();
  });

  it("keeps overlay and content mounted while closed with forceMount", async () => {
    const user = userEvent.setup();
    render(Example, { forceMount: true });
    await nextTick();
    const content = alertDialog();
    expect(content).toHaveAttribute("data-state", "closed");
    expect(overlay()).toHaveAttribute("data-state", "closed");

    await user.click(trigger());
    expect(content).toHaveAttribute("data-state", "open");
    await user.keyboard("{Escape}");
    expect(alertDialog()).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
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

  it("opens an alert dialog from inside a plain dialog and closes it first", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(DialogRoot, null, () => [
              h(DialogTrigger, null, () => "Open settings"),
              h(DialogPortal, null, () =>
                h(DialogContent, { "aria-label": "Settings" }, () =>
                  h(AlertDialogRoot, null, () => [
                    h(AlertDialogTrigger, null, () => "Reset"),
                    h(AlertDialogPortal, null, () =>
                      h(AlertDialogContent, { "aria-label": "Confirm reset" }, () => [
                        h(AlertDialogCancel, null, () => "Keep"),
                        h(AlertDialogAction, null, () => "Reset now"),
                      ]),
                    ),
                  ]),
                ),
              ),
            ]);
        },
      }),
    );
    await user.click(button("Open settings"));
    await user.click(button("Reset"));

    const inner = alertDialog() as HTMLElement;
    expect(inner).toHaveAttribute("aria-label", "Confirm reset");
    expect(inner).toHaveAttribute("data-scope", "alert-dialog");
    const settings = document.querySelector('[aria-label="Settings"]') as HTMLElement;
    expect(settings).toHaveAttribute("data-scope", "dialog");
    expect(button("Keep")).toHaveFocus();

    // A press on the outer dialog's content is outside the alert dialog, which stays open.
    await user.click(settings);
    expect(alertDialog()).not.toBeNull();

    await user.keyboard("{Escape}");
    expect(alertDialog()).toBeNull();
    expect(document.querySelector('[role="dialog"]')).toBe(settings);
    expect(button("Reset")).toHaveFocus();
  });

  it("re-renders useAlertDialog consumers when the alert dialog opens", async () => {
    const user = userEvent.setup();
    const State = defineComponent({
      setup() {
        const getAlertDialog = useAlertDialog();
        return () =>
          h("span", { "data-testid": "state" }, getAlertDialog().open ? "open" : "closed");
      },
    });
    render(
      defineComponent({
        setup() {
          return () =>
            h(AlertDialogRoot, null, () => [
              h(AlertDialogTrigger, null, () => "Delete account"),
              h(State),
            ]);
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
    expect(html).toContain('data-scope="alert-dialog"');
    expect(html).toContain('data-slot="trigger"');
    expect(html).toContain('aria-expanded="true"');
    // The portal renders nothing on the server, so the markup matches the first client render.
    expect(html).not.toContain('data-slot="content"');
  });

  it("has no axe violations while open", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());
    expect(alertDialog()).not.toBeNull();
    await expectNoAxeViolations(document.body);
  });

  it("has no axe violations while closed", async () => {
    render(Example);
    expect(alertDialog()).toBeNull();
    await expectNoAxeViolations(host());
  });
});
