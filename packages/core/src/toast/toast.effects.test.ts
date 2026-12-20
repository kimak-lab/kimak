// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDialogMachine } from "../dialog/dialog.machine.js";
import { trackDialog } from "../dialog/dialog.effects.js";
import { resetDismissStack } from "../platform/dismiss.js";
import {
  mountToaster,
  type ToastHarness,
  type ToastHarnessOptions,
} from "./__fixtures__/toast.harness.js";
import { trackToaster } from "./toast.effects.js";

const harnesses: ToastHarness[] = [];
const stoppers: Array<() => void> = [];

function mount(options: ToastHarnessOptions = {}): ToastHarness {
  const harness = mountToaster(options);
  harnesses.push(harness);
  return harness;
}

/** Lets the microtasks the effects queue after a focus move run. */
async function flush(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

/**
 * Moves focus the way a browser does for Tab or a click on another button: `focusout` with the
 * element that receives focus as `relatedTarget`, then the microtasks, then `focusin`. Between the
 * two events nothing has focus (`between` runs there), so `document.activeElement` is `body`. jsdom's own `focus()` fires
 * both events in one step and never shows that gap.
 */
async function moveFocusNatively(
  from: HTMLElement,
  to: HTMLElement,
  between?: () => void,
): Promise<void> {
  Object.defineProperty(document, "activeElement", {
    configurable: true,
    get: () => document.body,
  });
  try {
    from.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: to }));
    await flush();
  } finally {
    // Back to the prototype's getter, so the focus that follows is the real one.
    Reflect.deleteProperty(document, "activeElement");
  }
  between?.();
  to.focus();
  to.dispatchEvent(new FocusEvent("focusin", { bubbles: true, relatedTarget: from }));
}

function pointerOver(target: Element, relatedTarget: Element | null = null): void {
  // jsdom has no PointerEvent constructor; the listeners only read the target.
  target.dispatchEvent(new MouseEvent("pointerover", { bubbles: true, relatedTarget }));
}

function pointerOut(target: Element, relatedTarget: Element | null = null): void {
  target.dispatchEvent(new MouseEvent("pointerout", { bubbles: true, relatedTarget }));
}

function pointerDown(target: Element): void {
  target.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, composed: true }));
}

function key(name: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent("keydown", {
    key: name,
    code: name,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  (document.activeElement ?? document.body).dispatchEvent(event);
  return event;
}

function setVisibility(state: "visible" | "hidden"): void {
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => state });
  document.dispatchEvent(new Event("visibilitychange"));
}

/** Opens a modal dialog the way the dialog adapters do, with buttons inside its content. */
function openDialog() {
  const service = createDialogMachine({ id: "dlg" });
  const trigger = document.createElement("button");
  trigger.textContent = "Open";
  document.body.append(trigger);
  const content = document.createElement("div");
  content.tabIndex = -1;
  const first = document.createElement("button");
  const last = document.createElement("button");
  content.append(first, last);
  document.body.append(content);
  service.ref("trigger")(trigger);
  service.ref("content")(content);
  trigger.focus();
  service.send({ type: "OPEN" });
  const stop = trackDialog(service);
  stoppers.push(stop);
  return {
    service,
    trigger,
    content,
    first,
    last,
    isOpen: () => service.getSnapshot().context.open,
  };
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  while (stoppers.length > 0) stoppers.pop()?.();
  while (harnesses.length > 0) harnesses.pop()?.dispose();
  resetDismissStack();
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
  Reflect.deleteProperty(document, "visibilityState");
  document.body.innerHTML = "";
});

describe("trackToaster: lifetimes", () => {
  it("runs no lifetime until it is tracked", () => {
    const h = mount({ track: false });
    const id = h.toaster.toast("a");
    vi.advanceTimersByTime(60_000);
    expect(h.toaster.getToast(id)?.state).toBe("open");
    h.track();
    vi.advanceTimersByTime(4999);
    expect(h.toaster.getToast(id)?.state).toBe("open");
    vi.advanceTimersByTime(1);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
  });

  it("closes a toast after its duration and reports onAutoClose", () => {
    const onAutoClose = vi.fn();
    const onDismiss = vi.fn();
    const h = mount();
    const id = h.toaster.toast({ title: "a", onAutoClose, onDismiss });
    vi.advanceTimersByTime(4999);
    expect(h.toaster.getToast(id)?.state).toBe("open");
    expect(onAutoClose).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
    expect(h.get(id).root.getAttribute("data-state")).toBe("closed");
    expect(onAutoClose).toHaveBeenCalledTimes(1);
    expect(onDismiss).not.toHaveBeenCalled();
    vi.advanceTimersByTime(60_000);
    expect(onAutoClose).toHaveBeenCalledTimes(1);
  });

  it("uses the duration of the toast and of the toaster", () => {
    const h = mount({ options: { duration: 2000 } });
    const own = h.toaster.toast({ title: "own", duration: 800 });
    const inherited = h.toaster.toast("inherited");
    vi.advanceTimersByTime(800);
    expect(h.toaster.getToast(own)?.state).toBe("closed");
    expect(h.toaster.getToast(inherited)?.state).toBe("open");
    vi.advanceTimersByTime(1200);
    expect(h.toaster.getToast(inherited)?.state).toBe("closed");
  });

  it("never closes a toast with an infinite duration or a loading toast", () => {
    const h = mount();
    const forever = h.toaster.toast({ title: "a", duration: Infinity });
    const loading = h.toaster.loading("b");
    vi.advanceTimersByTime(10_000_000);
    expect(h.toaster.getToast(forever)?.state).toBe("open");
    expect(h.toaster.getToast(loading)?.state).toBe("open");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("starts the countdown of a toast that was added before the region was tracked", () => {
    const h = mount({ track: false });
    const id = h.toaster.toast("early");
    vi.advanceTimersByTime(3000);
    h.track();
    vi.advanceTimersByTime(4999);
    expect(h.toaster.getToast(id)?.state).toBe("open");
    vi.advanceTimersByTime(1);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
  });

  it("starts the countdown of a queued toast when it is shown, not before", () => {
    const h = mount({ options: { max: 1 } });
    const first = h.toaster.toast({ title: "first", duration: 1000 });
    const second = h.toaster.toast({ title: "second", duration: 3000 });
    expect(h.toaster.getToast(second)?.state).toBe("queued");
    vi.advanceTimersByTime(1000);
    expect(h.toaster.getToast(first)?.state).toBe("closed");
    expect(h.toaster.getToast(second)?.state).toBe("open");
    vi.advanceTimersByTime(2999);
    expect(h.toaster.getToast(second)?.state).toBe("open");
    vi.advanceTimersByTime(1);
    expect(h.toaster.getToast(second)?.state).toBe("closed");
  });

  it("restarts a running countdown when update changes the duration", () => {
    const h = mount();
    const id = h.toaster.toast("a");
    vi.advanceTimersByTime(3000);
    h.toaster.update(id, { duration: 10_000 });
    vi.advanceTimersByTime(9999);
    expect(h.toaster.getToast(id)?.state).toBe("open");
    vi.advanceTimersByTime(1);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
  });

  it("restarts a running countdown when update changes the type", () => {
    const h = mount();
    const id = h.toaster.toast("a");
    vi.advanceTimersByTime(3000);
    h.toaster.update(id, { type: "info" });
    vi.advanceTimersByTime(4999);
    expect(h.toaster.getToast(id)?.state).toBe("open");
    vi.advanceTimersByTime(1);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
  });

  it("keeps the countdown when update changes only the text", () => {
    const h = mount();
    const id = h.toaster.toast("a");
    vi.advanceTimersByTime(3000);
    h.toaster.update(id, { title: "b" });
    vi.advanceTimersByTime(2000);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
  });

  it("starts the countdown of a loading toast when it turns into a success", () => {
    const h = mount();
    const id = h.toaster.loading("a");
    vi.advanceTimersByTime(60_000);
    h.toaster.update(id, { type: "success", title: "done" });
    vi.advanceTimersByTime(4999);
    expect(h.toaster.getToast(id)?.state).toBe("open");
    vi.advanceTimersByTime(1);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
  });

  it("stops the countdown of a toast that is dismissed", () => {
    const onAutoClose = vi.fn();
    const h = mount();
    const id = h.toaster.toast({ title: "a", onAutoClose });
    h.toaster.dismiss(id);
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(60_000);
    expect(onAutoClose).not.toHaveBeenCalled();
  });
});

describe("trackToaster: pausing", () => {
  it("pauses while the pointer is over the region and resumes with the time that was left", () => {
    const h = mount();
    const id = h.toaster.toast("a");
    vi.advanceTimersByTime(3000);
    pointerOver(h.get(id).root, h.outside);
    vi.advanceTimersByTime(60_000);
    expect(h.toaster.getToast(id)?.state).toBe("open");
    pointerOver(h.outside, h.get(id).root);
    vi.advanceTimersByTime(1999);
    expect(h.toaster.getToast(id)?.state).toBe("open");
    vi.advanceTimersByTime(1);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
  });

  it("stays paused while the pointer moves between toasts", () => {
    const h = mount();
    const a = h.toaster.toast("a");
    const b = h.toaster.toast("b");
    pointerOver(h.get(a).root, h.outside);
    pointerOver(h.get(b).root, h.get(a).root);
    vi.advanceTimersByTime(60_000);
    expect(h.toaster.getToast(a)?.state).toBe("open");
    expect(h.toaster.getToast(b)?.state).toBe("open");
  });

  it("resumes when the pointer leaves the window", () => {
    const h = mount();
    const id = h.toaster.toast("a");
    pointerOver(h.get(id).root, h.outside);
    pointerOut(h.get(id).root, null);
    vi.advanceTimersByTime(5000);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
  });

  it("pauses while focus is inside the region and resumes when it leaves", async () => {
    const h = mount();
    const id = h.toaster.toast("a");
    vi.advanceTimersByTime(3000);
    h.get(id).close?.focus();
    vi.advanceTimersByTime(60_000);
    expect(h.toaster.getToast(id)?.state).toBe("open");
    h.outside.focus();
    await flush();
    vi.advanceTimersByTime(1999);
    expect(h.toaster.getToast(id)?.state).toBe("open");
    vi.advanceTimersByTime(1);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
  });

  it("keeps the lifetimes paused while focus moves inside the region", async () => {
    const h = mount();
    const id = h.toaster.toast({ title: "a", action: { label: "Undo", onClick: vi.fn() } });
    vi.advanceTimersByTime(3000);
    h.get(id).action?.focus();
    // Time that passes between the two events must not run the countdown out.
    await moveFocusNatively(h.get(id).action as HTMLElement, h.get(id).close as HTMLElement, () => {
      vi.advanceTimersByTime(60_000);
    });
    vi.advanceTimersByTime(60_000);
    expect(h.toaster.getToast(id)?.state).toBe("open");
    h.outside.focus();
    await flush();
    vi.advanceTimersByTime(1999);
    expect(h.toaster.getToast(id)?.state).toBe("open");
    vi.advanceTimersByTime(1);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
  });

  it("starts a toast that appears under a resting pointer paused", () => {
    const h = mount();
    const first = h.toaster.toast("first");
    pointerOver(h.get(first).root, h.outside);
    const second = h.toaster.toast("second");
    vi.advanceTimersByTime(60_000);
    expect(h.toaster.getToast(second)?.state).toBe("open");
    pointerOver(h.outside, h.get(first).root);
    vi.advanceTimersByTime(5000);
    expect(h.toaster.getToast(second)?.state).toBe("closed");
  });

  it("does not stay paused after every toast went away under a resting pointer", async () => {
    const h = mount({ exit: "immediate" });
    const first = h.toaster.toast("first");
    pointerOver(h.get(first).root, h.outside);
    h.toaster.dismiss();
    await flush();
    expect(h.has(first)).toBe(false);
    const second = h.toaster.toast("second");
    vi.advanceTimersByTime(5000);
    // Closed, and removed by the adapter at once.
    expect(h.toaster.getToast(second)).toBeUndefined();
  });

  it("pauses while the page is hidden and resumes when it is visible", () => {
    const h = mount();
    const id = h.toaster.toast("a");
    vi.advanceTimersByTime(3000);
    setVisibility("hidden");
    vi.advanceTimersByTime(60_000);
    expect(h.toaster.getToast(id)?.state).toBe("open");
    setVisibility("visible");
    vi.advanceTimersByTime(1999);
    expect(h.toaster.getToast(id)?.state).toBe("open");
    vi.advanceTimersByTime(1);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
  });

  it("pauses at once when the page is already hidden when tracking starts", () => {
    setVisibility("hidden");
    const h = mount();
    const id = h.toaster.toast("a");
    vi.advanceTimersByTime(60_000);
    expect(h.toaster.getToast(id)?.state).toBe("open");
    setVisibility("visible");
    vi.advanceTimersByTime(5000);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
  });

  it("resumes only when neither the pointer nor focus nor the page idle holds", async () => {
    const h = mount();
    const id = h.toaster.toast("a");
    pointerOver(h.get(id).root, h.outside);
    h.get(id).close?.focus();
    setVisibility("hidden");

    pointerOver(h.outside, h.get(id).root);
    vi.advanceTimersByTime(60_000);
    expect(h.toaster.getToast(id)?.state).toBe("open");

    setVisibility("visible");
    vi.advanceTimersByTime(60_000);
    expect(h.toaster.getToast(id)?.state).toBe("open");

    h.outside.focus();
    await flush();
    vi.advanceTimersByTime(5000);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
  });

  it("does not pause for the pointer or focus with pauseOnInteraction false", () => {
    const h = mount({ options: { pauseOnInteraction: false } });
    const id = h.toaster.toast("a");
    pointerOver(h.get(id).root, h.outside);
    h.get(id).close?.focus();
    vi.advanceTimersByTime(5000);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
  });

  it("does not pause for a hidden page with pauseOnPageIdle false", () => {
    const h = mount({ options: { pauseOnPageIdle: false } });
    const id = h.toaster.toast("a");
    setVisibility("hidden");
    vi.advanceTimersByTime(5000);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
  });
});

describe("trackToaster: the shortcut", () => {
  it("moves focus to the region and claims the key", () => {
    const h = mount();
    h.toaster.toast("a");
    h.outside.focus();
    const event = key("F8");
    expect(document.activeElement).toBe(h.viewport);
    expect(event.defaultPrevented).toBe(true);
  });

  it("gives focus back to where it was on a second press", () => {
    const h = mount();
    h.toaster.toast("a");
    h.outside.focus();
    key("F8");
    const event = key("F8");
    expect(document.activeElement).toBe(h.outside);
    expect(event.defaultPrevented).toBe(true);
  });

  it("gives focus back from a toast too, after Tab moved focus inside", () => {
    const h = mount();
    const id = h.toaster.toast("a");
    h.outside.focus();
    key("F8");
    h.get(id).close?.focus();
    key("F8");
    expect(document.activeElement).toBe(h.outside);
  });

  it("keeps the origin when focus moves between elements of the region", async () => {
    const h = mount();
    const id = h.toaster.toast({ title: "a", action: { label: "Undo", onClick: vi.fn() } });
    h.outside.focus();
    key("F8");
    await moveFocusNatively(h.viewport, h.get(id).action as HTMLElement);
    await moveFocusNatively(h.get(id).action as HTMLElement, h.get(id).close as HTMLElement);
    expect(document.activeElement).toBe(h.get(id).close);
    key("F8");
    expect(document.activeElement).toBe(h.outside);
  });

  it("returns focus to the origin with the shortcut after Tab moved inside the region", async () => {
    const h = mount();
    const id = h.toaster.toast("a");
    h.outside.focus();
    key("F8");
    await moveFocusNatively(h.viewport, h.get(id).close as HTMLElement);
    const event = key("F8");
    expect(document.activeElement).toBe(h.outside);
    expect(event.defaultPrevented).toBe(true);
  });

  it("does nothing, and keeps the key, while no toast is shown", () => {
    const h = mount();
    h.outside.focus();
    const event = key("F8");
    expect(document.activeElement).toBe(h.outside);
    expect(event.defaultPrevented).toBe(false);
  });

  it("does nothing while every toast is waiting for its exit", () => {
    const h = mount();
    const id = h.toaster.toast("a");
    h.toaster.dismiss(id);
    h.outside.focus();
    expect(key("F8").defaultPrevented).toBe(false);
  });

  it("ignores the key with a modifier it does not list", () => {
    const h = mount();
    h.toaster.toast("a");
    h.outside.focus();
    expect(key("F8", { shiftKey: true }).defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(h.outside);
  });

  it("follows the hotkey list, with modifiers", () => {
    const h = mount({ options: { hotkey: ["Alt+KeyT", "F6"] } });
    h.toaster.toast("a");
    h.outside.focus();
    expect(key("F8").defaultPrevented).toBe(false);
    key("t", { code: "KeyT", altKey: true });
    expect(document.activeElement).toBe(h.viewport);
    h.outside.focus();
    key("F6");
    expect(document.activeElement).toBe(h.viewport);
  });

  it("turns the shortcut off with an empty list", () => {
    const h = mount({ options: { hotkey: [] } });
    h.toaster.toast("a");
    h.outside.focus();
    expect(key("F8").defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(h.outside);
  });

  it("works for a viewport that was mounted after tracking started", () => {
    const h = mount({ track: false, mountViewport: false });
    const stop = trackToaster(h.toaster);
    stoppers.push(stop);
    h.toaster.toast("a");
    h.outside.focus();
    expect(key("F8").defaultPrevented).toBe(false);
    h.mountViewport();
    key("F8");
    expect(document.activeElement).toBe(h.viewport);
  });
});

describe("trackToaster: Escape", () => {
  it("dismisses the toast that has focus and claims the key", () => {
    const onDismiss = vi.fn();
    const h = mount();
    const id = h.toaster.toast({ title: "a", onDismiss });
    h.get(id).close?.focus();
    const event = key("Escape");
    expect(h.toaster.getToast(id)?.state).toBe("closed");
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
  });

  it("dismisses a toast that has focus on its own element", () => {
    const h = mount();
    const id = h.toaster.toast("a");
    h.get(id).root.focus();
    key("Escape");
    expect(h.toaster.getToast(id)?.state).toBe("closed");
  });

  it("moves focus to the next toast", () => {
    const h = mount();
    const a = h.toaster.toast("a");
    const b = h.toaster.toast("b");
    const c = h.toaster.toast("c");
    h.get(b).close?.focus();
    key("Escape");
    expect(h.toaster.getToast(b)?.state).toBe("closed");
    expect(document.activeElement).toBe(h.get(c).root);
    expect(h.toaster.getToast(a)?.state).toBe("open");
  });

  it("moves focus to the previous toast when the last one is dismissed", () => {
    const h = mount();
    const a = h.toaster.toast("a");
    const b = h.toaster.toast("b");
    h.get(b).close?.focus();
    key("Escape");
    expect(document.activeElement).toBe(h.get(a).root);
  });

  it("skips toasts that are closing when it looks for the neighbor", () => {
    const h = mount();
    const a = h.toaster.toast("a");
    const b = h.toaster.toast("b");
    const c = h.toaster.toast("c");
    h.toaster.dismiss(c);
    h.get(b).close?.focus();
    key("Escape");
    expect(document.activeElement).toBe(h.get(a).root);
  });

  it("moves focus to the neighbor in the order of a top placement", () => {
    const h = mount({ options: { placement: "top" } });
    const a = h.toaster.toast("a");
    const b = h.toaster.toast("b");
    const c = h.toaster.toast("c");
    expect(h.rendered()).toEqual([c, b, a]);
    h.get(b).close?.focus();
    key("Escape");
    expect(document.activeElement).toBe(h.get(a).root);
  });

  it("gives focus back to where it was when no toast is left", async () => {
    const h = mount();
    const id = h.toaster.toast("a");
    h.outside.focus();
    key("F8");
    h.get(id).close?.focus();
    key("Escape");
    await flush();
    expect(document.activeElement).toBe(h.outside);
  });

  it("gives focus back to where it was when it came from a Tab press into the region", () => {
    const h = mount();
    const id = h.toaster.toast("a");
    h.outside.focus();
    h.get(id).close?.focus();
    key("Escape");
    expect(document.activeElement).toBe(h.outside);
  });

  it("returns focus to the origin when Escape dismisses the last toast after Tab moved inside the region", async () => {
    const h = mount();
    const id = h.toaster.toast("a");
    h.outside.focus();
    key("F8");
    await moveFocusNatively(h.viewport, h.get(id).close as HTMLElement);
    key("Escape");
    await flush();
    expect(h.toaster.getToast(id)?.state).toBe("closed");
    expect(document.activeElement).toBe(h.outside);
  });

  it("keeps focus on the region when there is no neighbor and nowhere to return to", () => {
    const h = mount();
    const id = h.toaster.toast("a");
    h.get(id).close?.focus();
    key("Escape");
    expect(document.activeElement).toBe(h.viewport);
  });

  it("leaves a toast that is not dismissible alone and does not claim the key", () => {
    const h = mount();
    const id = h.toaster.toast({ title: "a", dismissible: false });
    h.get(id).root.focus();
    const event = key("Escape");
    expect(h.toaster.getToast(id)?.state).toBe("open");
    expect(event.defaultPrevented).toBe(false);
  });

  it("ignores Escape when focus is outside the region", () => {
    const h = mount();
    const id = h.toaster.toast("a");
    h.outside.focus();
    const event = key("Escape");
    expect(h.toaster.getToast(id)?.state).toBe("open");
    expect(event.defaultPrevented).toBe(false);
  });

  it("gives focus back on Escape when the region itself has focus", () => {
    const h = mount();
    const id = h.toaster.toast("a");
    h.outside.focus();
    key("F8");
    const event = key("Escape");
    expect(document.activeElement).toBe(h.outside);
    expect(event.defaultPrevented).toBe(true);
    expect(h.toaster.getToast(id)?.state).toBe("open");
  });
});

describe("trackToaster: focus that would be lost", () => {
  it("hands focus to the next toast when the focused toast is removed", () => {
    const h = mount();
    const a = h.toaster.toast("a");
    const b = h.toaster.toast("b");
    h.get(a).close?.focus();
    h.toaster.remove(a);
    expect(h.has(a)).toBe(false);
    expect(document.activeElement).toBe(h.get(b).root);
  });

  it("hands focus on before the element is removed when the exit ends at once", async () => {
    const h = mount({ exit: "immediate" });
    const a = h.toaster.toast("a");
    const b = h.toaster.toast("b");
    h.get(a).close?.focus();
    h.toaster.dismiss(a);
    await flush();
    expect(h.has(a)).toBe(false);
    expect(document.activeElement).toBe(h.get(b).root);
  });

  it("hands focus on when the close button is pressed", () => {
    const h = mount();
    const a = h.toaster.toast("a");
    const b = h.toaster.toast("b");
    const close = h.get(a).close;
    close?.focus();
    close?.click();
    expect(h.toaster.getToast(a)?.state).toBe("closed");
    expect(document.activeElement).toBe(h.get(b).root);
  });

  it("hands focus on when the action button is pressed", () => {
    const onClick = vi.fn();
    const h = mount();
    const a = h.toaster.toast({ title: "a", action: { label: "Undo", onClick } });
    const b = h.toaster.toast("b");
    const action = h.get(a).action;
    action?.focus();
    action?.click();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(h.toaster.getToast(a)?.state).toBe("closed");
    expect(document.activeElement).toBe(h.get(b).root);
  });

  it("hands focus back to where it was when the last toast is removed", () => {
    const h = mount();
    const a = h.toaster.toast("a");
    h.outside.focus();
    h.get(a).close?.focus();
    h.toaster.remove(a);
    expect(document.activeElement).toBe(h.outside);
  });

  it("does not take focus from an element the user moved to", async () => {
    const h = mount();
    const a = h.toaster.toast("a");
    h.toaster.toast("b");
    h.get(a).close?.focus();
    h.outside.focus();
    await flush();
    h.toaster.dismiss(a);
    expect(document.activeElement).toBe(h.outside);
  });

  it("does not move focus when a toast that does not have it closes", () => {
    const h = mount();
    const a = h.toaster.toast("a");
    const b = h.toaster.toast("b");
    h.get(a).close?.focus();
    h.toaster.dismiss(b);
    expect(document.activeElement).toBe(h.get(a).close);
  });

  it("runs the close button of a toast without a neighbor to the region", () => {
    const h = mount();
    const a = h.toaster.toast("a");
    h.get(a).close?.focus();
    h.get(a).close?.click();
    expect(document.activeElement).toBe(h.viewport);
  });
});

describe("trackToaster: cleanup", () => {
  it("stops every countdown and leaves open toasts open", () => {
    const h = mount();
    const id = h.toaster.toast("a");
    const stop = h.track();
    stop();
    h.dispose();
    harnesses.length = 0;
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(60_000);
    expect(h.toaster.getToast(id)?.state).toBe("open");
  });

  it("restarts the countdown from the full duration when it is tracked again", () => {
    const h = mount({ track: false });
    const id = h.toaster.toast("a");
    const stop = h.track();
    vi.advanceTimersByTime(4000);
    stop();
    h.track();
    vi.advanceTimersByTime(4999);
    expect(h.toaster.getToast(id)?.state).toBe("open");
    vi.advanceTimersByTime(1);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
  });

  it("removes every listener it added to the window and the document", () => {
    const h = mount({ track: false });
    h.toaster.toast("a");
    const windowCalls = vi.spyOn(window, "addEventListener");
    const documentCalls = vi.spyOn(document, "addEventListener");
    const windowRemoved = vi.spyOn(window, "removeEventListener");
    const documentRemoved = vi.spyOn(document, "removeEventListener");
    const stop = h.track();
    const added = [...windowCalls.mock.calls, ...documentCalls.mock.calls].map(([type]) => type);
    expect(added.length).toBeGreaterThan(0);
    stop();
    const removed = [...windowRemoved.mock.calls, ...documentRemoved.mock.calls].map(
      ([type]) => type,
    );
    for (const type of new Set(added)) expect(removed).toContain(type);
    expect(removed.length).toBeGreaterThanOrEqual(added.length);
  });

  it("leaves no shield layer behind when it is cleaned up right after a press inside the region", () => {
    const h = mount();
    const id = h.toaster.toast({ title: "a", duration: Infinity });
    const dialog = openDialog();
    pointerDown(h.get(id).root);
    h.dispose();
    harnesses.length = 0;
    pointerDown(document.body);
    expect(dialog.isOpen()).toBe(false);
  });

  it("is safe to run the cleanup twice", () => {
    const h = mount({ track: false });
    const stop = h.track();
    stop();
    expect(() => {
      stop();
    }).not.toThrow();
  });

  it("does not react to events after the cleanup", () => {
    const h = mount();
    h.toaster.toast("a");
    h.dispose();
    harnesses.length = 0;
    const outside = document.createElement("button");
    document.body.append(outside);
    outside.focus();
    expect(key("F8").defaultPrevented).toBe(false);
  });
});

describe("trackToaster: a second tracker on the same toaster", () => {
  it("shares one set of timers and listeners instead of doubling them", () => {
    const h = mount({ track: false });
    const id = h.toaster.toast("a");
    const add = vi.spyOn(window, "addEventListener");
    const stopFirst = h.track();
    const listenersOfOne = add.mock.calls.length;
    const timersOfOne = vi.getTimerCount();
    const stopSecond = trackToaster(h.toaster);
    expect(add.mock.calls.length).toBe(listenersOfOne);
    expect(vi.getTimerCount()).toBe(timersOfOne);
    vi.advanceTimersByTime(5000);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
    stopFirst();
    stopSecond();
  });

  it("keeps running until every tracker has run its cleanup", () => {
    const h = mount({ track: false });
    const id = h.toaster.toast("a");
    const stopFirst = h.track();
    const stopSecond = trackToaster(h.toaster);
    stopFirst();
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    vi.advanceTimersByTime(5000);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
    stopSecond();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("reports onAutoClose once with two trackers", () => {
    const onAutoClose = vi.fn();
    const h = mount({ track: false });
    h.toaster.toast({ title: "a", onAutoClose });
    h.track();
    h.track();
    vi.advanceTimersByTime(60_000);
    expect(onAutoClose).toHaveBeenCalledTimes(1);
  });

  it("starts a fresh tracker once the previous one has stopped", () => {
    const h = mount({ track: false });
    const id = h.toaster.toast("a");
    h.track()();
    trackToaster(h.toaster);
    vi.advanceTimersByTime(5000);
    expect(h.toaster.getToast(id)?.state).toBe("closed");
  });
});

describe("trackToaster: modal layers", () => {
  it("leaves the region interactive and announced while a modal dialog is open", () => {
    const h = mount();
    h.toaster.toast("a");
    const dialog = openDialog();
    expect(dialog.isOpen()).toBe(true);
    // The dialog made the rest of the page inert: that is what would have silenced the region.
    expect(h.outside.hasAttribute("inert")).toBe(true);
    expect(h.viewport.hasAttribute("inert")).toBe(false);
    expect(h.viewport.hasAttribute("aria-hidden")).toBe(false);
    expect(h.viewport.getAttribute("aria-live")).toBe("off");
  });

  it("does not close a dialog when a press lands on a toast", () => {
    const h = mount();
    const id = h.toaster.toast("a");
    const dialog = openDialog();
    pointerDown(h.get(id).close ?? h.get(id).root);
    expect(dialog.isOpen()).toBe(true);
  });

  it("still closes the dialog for a press elsewhere outside it", () => {
    const h = mount();
    h.toaster.toast("a");
    const dialog = openDialog();
    pointerDown(h.outside);
    expect(dialog.isOpen()).toBe(false);
  });

  it("does not close a dialog when focus moves onto a toast, and keeps focus there", async () => {
    const h = mount();
    const id = h.toaster.toast("a");
    const dialog = openDialog();
    h.get(id).close?.focus();
    await flush();
    expect(dialog.isOpen()).toBe(true);
    expect(document.activeElement).toBe(h.get(id).close);
  });

  it("closes a toast with its close button while a dialog is open, without closing the dialog", () => {
    const h = mount();
    const id = h.toaster.toast("a");
    const dialog = openDialog();
    const close = h.get(id).close;
    close?.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
    close?.click();
    expect(h.toaster.getToast(id)?.state).toBe("closed");
    expect(dialog.isOpen()).toBe(true);
  });

  it("moves focus to the region with the shortcut while a trapping dialog is open, and back", async () => {
    const h = mount();
    h.toaster.toast("a");
    const dialog = openDialog();
    dialog.first.focus();
    key("F8");
    await flush();
    expect(document.activeElement).toBe(h.viewport);
    expect(dialog.isOpen()).toBe(true);
    key("F8");
    expect(document.activeElement).toBe(dialog.first);
  });

  it("dismisses a toast with Escape without closing the dialog under it", () => {
    const h = mount();
    const id = h.toaster.toast("a");
    const dialog = openDialog();
    h.get(id).close?.focus();
    key("Escape");
    expect(h.toaster.getToast(id)?.state).toBe("closed");
    expect(dialog.isOpen()).toBe(true);
  });

  it("lets the dialog trap focus again once focus has left the region", async () => {
    const h = mount();
    const id = h.toaster.toast("a");
    const dialog = openDialog();
    h.get(id).close?.focus();
    await flush();
    dialog.first.focus();
    await flush();
    h.outside.focus();
    await flush();
    expect(dialog.content.contains(document.activeElement)).toBe(true);
  });

  it.todo(
    "reaches the region with Tab and Shift+Tab while a trapping dialog is open: the dialog's trap cycles inside its content, so only the shortcut and the pointer reach the toasts. It needs `trackFocusScope` to accept extra containers that count as inside the scope (platform/focus.ts).",
  );

  it("leaves a region that mounts after a modal dialog opened interactive", () => {
    const dialog = openDialog();
    const h = mount();
    const id = h.toaster.toast("a");
    expect(h.viewport.hasAttribute("inert")).toBe(false);
    pointerDown(h.get(id).root);
    expect(dialog.isOpen()).toBe(true);
  });
});
