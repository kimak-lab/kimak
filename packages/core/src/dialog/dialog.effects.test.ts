// @vitest-environment jsdom
import { createAnatomy, dialogAnatomy } from "@kimak/spec";
import { afterEach, describe, expect, it, vi } from "vitest";
import { identityPropTypes } from "../normalize.js";
import { resetDismissStack } from "../platform/dismiss.js";
import { connectDialog } from "./dialog.connect.js";
import { trackDialog } from "./dialog.effects.js";
import { createDialogMachine, isDialogOpen, type DialogService } from "./dialog.machine.js";
import type { DialogProps } from "./dialog.types.js";
import type { DialogVariant } from "./dialog.variant.js";

function button(label: string, parent: HTMLElement = document.body): HTMLButtonElement {
  const node = document.createElement("button");
  node.type = "button";
  node.textContent = label;
  parent.append(node);
  return node;
}

interface MountOptions {
  props?: DialogProps;
  variant?: DialogVariant;
  /** Buttons rendered inside the content, in order. */
  buttons?: string[];
  /** Where the trigger lives. A dialog opened from another dialog puts it in that content. */
  triggerHost?: HTMLElement;
  /** Render no trigger, as a dialog opened from a menu item or controlled from outside. */
  withoutTrigger?: boolean;
}

/**
 * Renders a dialog the way the React adapter does: the overlay and the content are direct
 * children of `body` (a portal), the trigger stays where it is, and `trackDialog` runs while the
 * machine is open and stops when it closes (what `useTrackWhile` does).
 */
function mount(options: MountOptions = {}) {
  const { props = {}, variant, buttons = ["First", "Last"], triggerHost = page() } = options;
  const service = createDialogMachine({ id: `dlg-${ids++}`, ...props });
  const trigger = options.withoutTrigger ? null : button("Open", triggerHost);
  const overlay = document.createElement("div");
  const content = document.createElement("div");
  content.tabIndex = -1;
  document.body.append(overlay, content);
  const inside = buttons.map((label) => button(label, content));

  if (trigger) service.ref("trigger")(trigger);
  service.ref("overlay")(overlay);
  service.ref("content")(content);

  let stop: (() => void) | null = null;
  const sync = () => {
    const open = isDialogOpen(service.getSnapshot().context, service.getSnapshot().props);
    if (open && !stop) stop = trackDialog(service, variant);
    else if (!open && stop) {
      stop();
      stop = null;
    }
  };
  service.subscribe(sync);

  return {
    service,
    trigger,
    overlay,
    content,
    inside,
    open() {
      trigger?.focus();
      service.send({ type: "OPEN" });
    },
    close() {
      service.send({ type: "CLOSE" });
    },
    isOpen: () => isDialogOpen(service.getSnapshot().context, service.getSnapshot().props),
    isTracking: () => stop !== null,
  };
}

let ids = 0;

function page(): HTMLElement {
  const existing = document.getElementById("page");
  if (existing) return existing;
  const root = document.createElement("main");
  root.id = "page";
  document.body.prepend(root);
  button("Page button", root);
  return root;
}

function pointerDown(target: Element): void {
  // jsdom has no PointerEvent constructor; the listener only reads the target.
  target.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, composed: true }));
}

function key(name: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent("keydown", {
    key: name,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  (document.activeElement ?? document.body).dispatchEvent(event);
  return event;
}

const escape = () => key("Escape");
const tab = (shiftKey = false) => key("Tab", { shiftKey });

afterEach(() => {
  resetDismissStack();
  document.body.innerHTML = "";
  document.body.removeAttribute("style");
  document.documentElement.removeAttribute("style");
});

describe("trackDialog: focus", () => {
  it("moves focus to the first tabbable element inside the content", () => {
    const dialog = mount();
    dialog.open();
    expect(dialog.inside[0]).toHaveFocus();
  });

  it("moves focus to the content when it has no tabbable element", () => {
    const dialog = mount({ buttons: [] });
    dialog.open();
    expect(dialog.content).toHaveFocus();
  });

  it("moves focus to the element initialFocus returns", () => {
    const dialog = mount();
    dialog.service.setProps({ id: "dlg", initialFocus: () => dialog.inside[1] ?? null });
    dialog.open();
    expect(dialog.inside[1]).toHaveFocus();
  });

  it("falls back to the default target when initialFocus returns null", () => {
    const dialog = mount({ props: { initialFocus: () => null } });
    dialog.open();
    expect(dialog.inside[0]).toHaveFocus();
  });

  it("returns focus to the trigger when the dialog closes", () => {
    const dialog = mount();
    dialog.open();
    expect(dialog.trigger).not.toHaveFocus();
    dialog.close();
    expect(dialog.trigger).toHaveFocus();
  });

  it("returns focus to the element finalFocus returns", () => {
    const target = button("Target");
    const dialog = mount({ props: { finalFocus: () => target } });
    dialog.open();
    dialog.close();
    expect(target).toHaveFocus();
  });

  it("returns focus to the element that had it when there is no trigger", () => {
    const origin = button("Origin");
    const dialog = mount({ withoutTrigger: true });
    origin.focus();
    dialog.service.send({ type: "OPEN" });
    expect(dialog.inside[0]).toHaveFocus();
    dialog.close();
    expect(origin).toHaveFocus();
  });

  it("returns focus after the page is interactive again", () => {
    const dialog = mount();
    const seen: Array<{ inert: boolean; locked: boolean }> = [];
    dialog.trigger?.addEventListener("focus", () => {
      seen.push({
        inert: dialog.trigger?.hasAttribute("inert") ?? false,
        locked: document.documentElement.style.overflow === "hidden",
      });
    });
    dialog.open();
    seen.length = 0;
    dialog.close();
    expect(seen).toEqual([{ inert: false, locked: false }]);
  });

  it("wraps Tab from the last tabbable element to the first while modal", () => {
    const dialog = mount();
    dialog.open();
    dialog.inside[1]?.focus();
    expect(tab().defaultPrevented).toBe(true);
    expect(dialog.inside[0]).toHaveFocus();
  });

  it("wraps Shift+Tab from the first tabbable element to the last while modal", () => {
    const dialog = mount();
    dialog.open();
    dialog.inside[0]?.focus();
    expect(tab(true).defaultPrevented).toBe(true);
    expect(dialog.inside[1]).toHaveFocus();
  });

  it("does not trap Tab while not modal", () => {
    const dialog = mount({ props: { modal: false } });
    dialog.open();
    dialog.inside[1]?.focus();
    expect(tab().defaultPrevented).toBe(false);
  });

  it("pulls focus back inside when it lands outside while modal", () => {
    const dialog = mount();
    dialog.open();
    page().querySelector("button")?.focus();
    expect(dialog.content.contains(document.activeElement)).toBe(true);
  });
});

describe("trackDialog: dismissal", () => {
  it("closes on Escape", () => {
    const dialog = mount();
    dialog.open();
    expect(escape().defaultPrevented).toBe(true);
    expect(dialog.isOpen()).toBe(false);
    expect(dialog.isTracking()).toBe(false);
  });

  it("stays open on Escape when closeOnEscape is false", () => {
    const dialog = mount({ props: { closeOnEscape: false } });
    dialog.open();
    escape();
    expect(dialog.isOpen()).toBe(true);
  });

  it("reads closeOnEscape at the time of the key press", () => {
    const dialog = mount();
    dialog.open();
    dialog.service.setProps({ id: "dlg", closeOnEscape: false });
    escape();
    expect(dialog.isOpen()).toBe(true);
  });

  it("closes on a press outside the content", () => {
    const dialog = mount();
    dialog.open();
    pointerDown(dialog.overlay);
    expect(dialog.isOpen()).toBe(false);
  });

  it("stays open on a press outside when closeOnInteractOutside is false", () => {
    const dialog = mount({ props: { closeOnInteractOutside: false } });
    dialog.open();
    pointerDown(dialog.overlay);
    expect(dialog.isOpen()).toBe(true);
  });

  it("stays open on a press inside the content", () => {
    const dialog = mount();
    dialog.open();
    pointerDown(dialog.inside[1] as HTMLElement);
    pointerDown(dialog.content);
    expect(dialog.isOpen()).toBe(true);
  });

  it("does not treat a press on the trigger as outside", () => {
    const dialog = mount({ props: { modal: false } });
    dialog.open();
    pointerDown(dialog.trigger as HTMLElement);
    expect(dialog.isOpen()).toBe(true);
  });

  it("closes when focus moves outside while not modal", () => {
    const dialog = mount({ props: { modal: false } });
    dialog.open();
    const outside = page().querySelector("button") as HTMLElement;
    outside.focus();
    expect(dialog.isOpen()).toBe(false);
    expect(outside).toHaveFocus();
  });

  it("leaves focus where the user put it after a press outside while not modal", () => {
    const dialog = mount({ props: { modal: false } });
    dialog.open();
    pointerDown(dialog.overlay);
    document.body.focus();
    expect(dialog.isOpen()).toBe(false);
    expect(dialog.trigger).not.toHaveFocus();
  });

  it("returns focus to the trigger after a press outside while modal", () => {
    const dialog = mount();
    dialog.open();
    pointerDown(dialog.overlay);
    expect(dialog.isOpen()).toBe(false);
    expect(dialog.trigger).toHaveFocus();
  });

  it("stops listening once cleaned up", () => {
    const onOpenChange = vi.fn();
    const dialog = mount({ props: { onOpenChange } });
    const stop = trackDialog(dialog.service);
    stop();
    stop();
    escape();
    pointerDown(dialog.overlay);
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

describe("trackDialog: modal", () => {
  it("locks the page scroll while open and releases it on close", () => {
    const dialog = mount();
    expect(document.documentElement.style.overflow).toBe("");
    dialog.open();
    expect(document.documentElement.style.overflow).toBe("hidden");
    dialog.close();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("makes everything outside the content inert and restores it on close", () => {
    const dialog = mount();
    const main = page();
    main.setAttribute("aria-hidden", "false");
    dialog.open();

    expect(main).toHaveAttribute("inert");
    expect(main).toHaveAttribute("aria-hidden", "true");
    expect(dialog.overlay).toHaveAttribute("inert");
    expect(dialog.content).not.toHaveAttribute("inert");
    expect(dialog.content).not.toHaveAttribute("aria-hidden");

    dialog.close();
    expect(main).not.toHaveAttribute("inert");
    expect(main).toHaveAttribute("aria-hidden", "false");
    expect(dialog.overlay).not.toHaveAttribute("inert");
    expect(dialog.overlay).not.toHaveAttribute("aria-hidden");
  });

  it("leaves content added after it opened interactive", () => {
    const dialog = mount();
    dialog.open();
    const popover = document.createElement("div");
    document.body.append(popover);
    expect(popover).not.toHaveAttribute("inert");
  });

  it("does none of the modal parts while not modal", () => {
    const dialog = mount({ props: { modal: false } });
    dialog.open();
    expect(document.documentElement.style.overflow).toBe("");
    expect(page()).not.toHaveAttribute("inert");
    expect(dialog.overlay).not.toHaveAttribute("inert");
    dialog.inside[1]?.focus();
    expect(tab().defaultPrevented).toBe(false);
    // The dismissable layer and the focus scope still run.
    expect(dialog.inside[1]).toHaveFocus();
    escape();
    expect(dialog.isOpen()).toBe(false);
  });

  it("reads modal when the dialog opens", () => {
    const dialog = mount();
    dialog.service.setProps({ id: "dlg", modal: false });
    dialog.open();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("releases everything when the cleanup runs, even if the dialog never closes", () => {
    const dialog = mount();
    dialog.open();
    const stop = trackDialog(dialog.service);
    stop();
    expect(document.documentElement.style.overflow).toBe("hidden");
    dialog.close();
    expect(document.documentElement.style.overflow).toBe("");
    expect(page()).not.toHaveAttribute("inert");
  });
});

describe("trackDialog: nested dialogs", () => {
  function nest(innerProps: DialogProps = {}, outerProps: DialogProps = {}) {
    const outer = mount({ props: outerProps, buttons: ["Outer first", "Open inner"] });
    outer.open();
    const innerTrigger = outer.inside[1] as HTMLElement;
    const inner = mount({
      props: innerProps,
      buttons: ["Inner first", "Inner last"],
      triggerHost: outer.content,
      withoutTrigger: true,
    });
    // The inner trigger is the outer content's own button.
    inner.service.ref("trigger")(innerTrigger);
    innerTrigger.focus();
    inner.service.send({ type: "OPEN" });
    return { outer, inner, innerTrigger };
  }

  it("closes only the top dialog on Escape", () => {
    const { outer, inner } = nest();
    escape();
    expect(inner.isOpen()).toBe(false);
    expect(outer.isOpen()).toBe(true);
    escape();
    expect(outer.isOpen()).toBe(false);
  });

  it("does not close the outer dialog on a press inside the inner one", () => {
    const { outer, inner } = nest();
    pointerDown(inner.inside[0] as HTMLElement);
    expect(inner.isOpen()).toBe(true);
    expect(outer.isOpen()).toBe(true);
  });

  it("closes only the inner dialog on a press on its overlay", () => {
    const { outer, inner } = nest();
    pointerDown(inner.overlay);
    expect(inner.isOpen()).toBe(false);
    expect(outer.isOpen()).toBe(true);
  });

  it("keeps the scroll locked until the last dialog closes", () => {
    const { outer, inner } = nest();
    expect(document.documentElement.style.overflow).toBe("hidden");
    inner.close();
    expect(document.documentElement.style.overflow).toBe("hidden");
    outer.close();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("returns focus level by level", () => {
    const { outer, inner, innerTrigger } = nest();
    expect(inner.inside[0]).toHaveFocus();
    inner.close();
    expect(innerTrigger).toHaveFocus();
    outer.close();
    expect(outer.trigger).toHaveFocus();
  });

  it("traps Tab in the top dialog only", () => {
    const { outer, inner } = nest();
    inner.inside[1]?.focus();
    tab();
    expect(inner.inside[0]).toHaveFocus();
    inner.close();
    outer.inside[1]?.focus();
    tab();
    expect(outer.inside[0]).toHaveFocus();
  });

  it("keeps the outer dialog inert while the inner one is open, and restores it after", () => {
    const { outer, inner } = nest();
    expect(outer.content).toHaveAttribute("inert");
    expect(inner.content).not.toHaveAttribute("inert");
    expect(page()).toHaveAttribute("inert");

    inner.close();
    expect(outer.content).not.toHaveAttribute("inert");
    expect(outer.content).not.toHaveAttribute("aria-hidden");
    expect(page()).toHaveAttribute("inert");

    outer.close();
    expect(page()).not.toHaveAttribute("inert");
  });

  it("closes the inner dialog first when the outer one is closed from outside", () => {
    const { outer, inner } = nest({ modal: false }, { modal: false });
    pointerDown(page());
    expect(inner.isOpen()).toBe(false);
    expect(outer.isOpen()).toBe(false);
  });
});

describe("dialog variants", () => {
  const alertDialogAnatomy = createAnatomy("alert-dialog", [
    ...dialogAnatomy.parts,
    "action",
    "cancel",
  ] as const);

  const alertDialogVariant: DialogVariant = {
    anatomy: alertDialogAnatomy,
    role: "alertdialog",
    defaults: { closeOnInteractOutside: false },
    getInitialFocus: (service: DialogService) => service.refs.cancel,
  };

  function mountAlert(props: DialogProps = {}) {
    const dialog = mount({ props, variant: alertDialogVariant, buttons: ["Action", "Cancel"] });
    dialog.service.ref("cancel")(dialog.inside[1] as HTMLElement);
    return dialog;
  }

  it("connects the machine under a second anatomy, role, and defaults", () => {
    const service = createDialogMachine({ id: "alert", defaultOpen: true });
    const api = connectDialog(service, identityPropTypes, alertDialogVariant);
    const parts = [
      api.getTriggerProps(),
      api.getOverlayProps(),
      api.getContentProps(),
      api.getHeaderProps(),
      api.getTitleProps(),
      api.getDescriptionProps(),
      api.getFooterProps(),
      api.getCloseProps(),
    ];
    expect(parts.map((props) => props["data-scope"])).toEqual(Array(8).fill("alert-dialog"));
    expect(parts.map((props) => props["data-slot"])).toEqual(dialogAnatomy.parts);
    expect(api.getContentProps().role).toBe("alertdialog");
    expect(api.getContentProps()["aria-modal"]).toBe(true);
    expect(api.getContentProps().id).toBe("alert:content");
  });

  it("does not close on a press outside by default, and moves focus to the variant's target", () => {
    const dialog = mountAlert();
    dialog.open();
    expect(dialog.inside[1]).toHaveFocus();
    pointerDown(dialog.overlay);
    expect(dialog.isOpen()).toBe(true);
    escape();
    expect(dialog.isOpen()).toBe(false);
    expect(dialog.trigger).toHaveFocus();
  });

  it("lets a prop override the variant's default, and initialFocus override its focus target", () => {
    const dialog = mountAlert({
      closeOnInteractOutside: true,
      initialFocus: () => dialog.inside[0] ?? null,
    });
    dialog.open();
    expect(dialog.inside[0]).toHaveFocus();
    pointerDown(dialog.overlay);
    expect(dialog.isOpen()).toBe(false);
  });

  it("falls back to the default focus target when the variant has none yet", () => {
    const dialog = mount({ variant: alertDialogVariant });
    dialog.open();
    expect(dialog.inside[0]).toHaveFocus();
  });

  it("names the default id after the variant's scope", () => {
    const service = createDialogMachine({});
    const api = connectDialog(service, identityPropTypes, alertDialogVariant);
    expect(api.getContentProps().id).toBe("alert-dialog:content");
  });
});
