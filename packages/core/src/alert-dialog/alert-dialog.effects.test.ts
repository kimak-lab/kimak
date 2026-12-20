// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { resetDismissStack } from "../platform/dismiss.js";
import { isDialogOpen } from "../dialog/dialog.machine.js";
import { createAlertDialogMachine } from "./alert-dialog.machine.js";
import { trackAlertDialog } from "./alert-dialog.effects.js";
import type { AlertDialogProps } from "./alert-dialog.types.js";

function button(label: string, parent: HTMLElement = document.body): HTMLButtonElement {
  const node = document.createElement("button");
  node.type = "button";
  node.textContent = label;
  parent.append(node);
  return node;
}

let ids = 0;
const stoppers: Array<() => void> = [];

/**
 * Renders an alert dialog the way the React adapter does: the overlay and the content are
 * direct children of `body`, the trigger stays on the page, and `trackAlertDialog` runs while
 * the machine is open.
 */
function mount(props: AlertDialogProps = {}) {
  const service = createAlertDialogMachine({ id: `alert-${ids++}`, ...props });
  const page = document.createElement("main");
  document.body.append(page);
  const trigger = button("Open", page);
  const overlay = document.createElement("div");
  const content = document.createElement("div");
  content.tabIndex = -1;
  document.body.append(overlay, content);
  const action = button("Delete", content);
  const cancel = button("Keep", content);

  service.ref("trigger")(trigger);
  service.ref("overlay")(overlay);
  service.ref("content")(content);
  service.ref("cancel")(cancel);

  let stop: (() => void) | null = null;
  service.subscribe(() => {
    const open = isDialogOpen(service.getSnapshot().context, service.getSnapshot().props);
    if (open && !stop) stop = trackAlertDialog(service);
    else if (!open && stop) {
      stop();
      stop = null;
    }
  });
  stoppers.push(() => {
    stop?.();
    stop = null;
  });

  return {
    service,
    page,
    trigger,
    overlay,
    content,
    action,
    cancel,
    open() {
      trigger.focus();
      service.send({ type: "OPEN" });
    },
    isOpen: () => isDialogOpen(service.getSnapshot().context, service.getSnapshot().props),
  };
}

function pointerDown(target: Element): void {
  // jsdom has no PointerEvent constructor; the listener only reads the target.
  target.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, composed: true }));
}

function escape(): void {
  (document.activeElement ?? document.body).dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
  );
}

afterEach(() => {
  while (stoppers.length > 0) stoppers.pop()?.();
  resetDismissStack();
  document.body.innerHTML = "";
  document.body.removeAttribute("style");
  document.documentElement.removeAttribute("style");
});

describe("trackAlertDialog", () => {
  it("moves focus to the cancel button, not to the first tabbable element", () => {
    const alert = mount();
    alert.open();
    expect(document.activeElement).toBe(alert.cancel);
    expect(alert.content.firstElementChild).toBe(alert.action);
  });

  it("does not close on a press outside by default", () => {
    const alert = mount();
    alert.open();
    pointerDown(alert.overlay);
    pointerDown(alert.page);
    expect(alert.isOpen()).toBe(true);
  });

  it("closes on a press outside only when closeOnInteractOutside is true", () => {
    const alert = mount({ closeOnInteractOutside: true });
    alert.open();
    pointerDown(alert.overlay);
    expect(alert.isOpen()).toBe(false);
  });

  it("closes on Escape and returns focus to the trigger", () => {
    const alert = mount();
    alert.open();
    escape();
    expect(alert.isOpen()).toBe(false);
    expect(document.activeElement).toBe(alert.trigger);
  });

  it("stays open on Escape when closeOnEscape is false", () => {
    const alert = mount({ closeOnEscape: false });
    alert.open();
    escape();
    expect(alert.isOpen()).toBe(true);
  });

  it("lets initialFocus override the cancel button", () => {
    const alert = mount();
    alert.service.setProps({ id: "alert", initialFocus: () => alert.action });
    alert.open();
    expect(document.activeElement).toBe(alert.action);
  });

  it("is always modal: it locks the scroll and makes the page inert", () => {
    const alert = mount();
    alert.open();
    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(alert.page.hasAttribute("inert")).toBe(true);
    expect(alert.content.hasAttribute("inert")).toBe(false);
    escape();
    expect(document.documentElement.style.overflow).toBe("");
    expect(alert.page.hasAttribute("inert")).toBe(false);
  });
});
