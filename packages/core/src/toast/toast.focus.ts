import { trackDismissableLayer } from "../platform/dismiss.js";
import { trackFocusScope } from "../platform/focus.js";
import { matchesHotkey, parseHotkey, type Hotkey } from "./toast.hotkey.js";
import type { ToastRegion } from "./toast.region.js";

function focusElement(element: HTMLElement): void {
  element.focus({ preventScroll: true });
}

/**
 * Focus handling of the region, while it is tracked:
 *
 * - **The shortcut.** A key of `hotkey` moves focus to the region and remembers where it was. A
 *   second press, with focus inside, gives it back. Nothing happens, and the key is not claimed,
 *   while no toast is shown.
 * - **Escape.** With focus inside an open, dismissible toast it dismisses that toast. With focus on
 *   the region itself it gives focus back.
 * - **Focus that would be lost.** When the toast that has focus closes or goes away (a dismissal
 *   by Escape, the close button, the action, a timer that ended, or code), focus moves to the
 *   neighboring toast (the next one, else the previous one), else back to where it was before the
 *   region took focus, else to the region. It never falls to `body`.
 * - **Modal layers.** While focus or a press is inside the region it is not "outside" for the
 *   layers below: a press on a toast does not close a dialog or a popover, and a trapping dialog
 *   does not pull focus away from the region.
 *
 * @param onInsideChange - Called when focus enters or leaves the region.
 * @returns A cleanup function.
 */
export function trackToastFocus(
  region: ToastRegion,
  onInsideChange: (inside: boolean) => void,
): () => void {
  const { toaster, doc, view } = region;
  const hotkeys = toaster
    .getSnapshot()
    .props.hotkey.map(parseHotkey)
    .filter((hotkey): hotkey is Hotkey => hotkey !== null);

  let inside = false;
  /** The element that had focus before the region took it. */
  let origin: HTMLElement | null = null;
  /** The toast that has focus. */
  let focusedId: string | null = null;
  /** The ids rendered after the previous change, to find the neighbor of a toast that is gone. */
  let renderedIds = region.getRenderedIds();
  let releaseScope: (() => void) | null = null;
  let releaseShield: (() => void) | null = null;
  let shieldTimer: ReturnType<typeof setTimeout> | undefined;

  const isOpen = (id: string): boolean => toaster.getToast(id)?.state === "open";

  // A press inside the region must not count as outside for the dismissable layers below. They
  // walk their stack from the top and stop at the first layer the event is inside, so a layer
  // registered now, on top, shields them. It is dropped once the event has been handled.
  const shield = (): void => {
    releaseShield ??= trackDismissableLayer(doc, {
      getElements: () => [region.getViewport()],
      onDismiss: () => {},
      closeOnEscape: false,
      closeOnInteractOutside: false,
    });
    clearTimeout(shieldTimer);
    shieldTimer = setTimeout(() => {
      releaseShield?.();
      releaseShield = null;
    }, 0);
  };

  // A trapping dialog pulls focus back inside itself when it lands outside. A scope on top of the
  // stack that does not trap pauses it, as the menus do, until focus leaves the region.
  const holdScope = (viewport: HTMLElement): void => {
    releaseScope ??= trackFocusScope(viewport, {
      trap: false,
      initialFocus: false,
      returnFocus: false,
    });
  };

  const enter = (): void => {
    if (inside) return;
    inside = true;
    onInsideChange(true);
  };

  const leave = (): void => {
    focusedId = null;
    origin = null;
    releaseScope?.();
    releaseScope = null;
    if (!inside) return;
    inside = false;
    onInsideChange(false);
  };

  const restoreOrigin = (): boolean => {
    const target = origin;
    if (!target?.isConnected) return false;
    focusElement(target);
    return true;
  };

  /** The open toast next to `id` in render order: the next one, else the previous one. */
  const findNeighbor = (id: string): string | null => {
    const index = renderedIds.indexOf(id);
    const after = index === -1 ? [] : renderedIds.slice(index + 1);
    const before = index === -1 ? [] : renderedIds.slice(0, index).reverse();
    return [...after, ...before].find(isOpen) ?? null;
  };

  /**
   * Moves focus off a toast that closed or went away, if it still had focus (or has just lost it
   * to `body` because its element was removed). Returns whether the focused toast was one of
   * those, so the caller knows focus was handled.
   */
  const relocateFocus = (): boolean => {
    if (focusedId === null || isOpen(focusedId)) return false;
    const lostId = focusedId;
    const active = doc.activeElement;
    const viewport = region.getViewport();
    const stillOnIt = Boolean(active && region.getToastId(active) === lostId);
    const fell = !active || active === doc.body;
    focusedId = null;
    if (!stillOnIt && !fell) return false;

    const neighbor = findNeighbor(lostId);
    const neighborElement = neighbor === null ? null : region.getToastElement(neighbor);
    if (neighborElement) focusElement(neighborElement);
    else if (!restoreOrigin() && viewport) focusElement(viewport);
    return true;
  };

  const onChange = (): void => {
    relocateFocus();
    renderedIds = region.getRenderedIds();
  };

  const onFocusIn = (event: Event): void => {
    const viewport = region.getViewport();
    const target = event.target;
    if (!viewport || !(target instanceof Node) || !viewport.contains(target)) return;
    shield();
    holdScope(viewport);
    const related = (event as FocusEvent).relatedTarget;
    if (related instanceof HTMLElement && related !== doc.body && !viewport.contains(related)) {
      origin = related;
    }
    focusedId = region.getToastId(target);
    enter();
  };

  // `relatedTarget` is the element that receives focus, and it is what tells a move inside the
  // region from a move out of it. A browser fires `focusout` and `focusin` as separate steps and
  // runs microtasks in between, when `activeElement` is `body`, so `activeElement` cannot decide
  // a native move (Tab, a click on another button). Only a `null` target is ambiguous: the focused
  // element was removed, the page was clicked, or the window lost focus. Those are decided after
  // the move settled, from `activeElement`.
  const onFocusOut = (event: Event): void => {
    const viewport = region.getViewport();
    if (!viewport || !(event.target instanceof Node) || !viewport.contains(event.target)) return;
    const next = (event as FocusEvent).relatedTarget;
    if (next instanceof Node) {
      // Focus stays in the region, and the `focusin` that follows records where. Otherwise it
      // went to another element on purpose, and the region must not take it back.
      if (!viewport.contains(next)) leave();
      return;
    }
    queueMicrotask(() => {
      if (!inside || viewport.contains(doc.activeElement)) return;
      if (!relocateFocus()) leave();
    });
  };

  const onPointerDown = (event: Event): void => {
    const viewport = region.getViewport();
    if (viewport && event.target instanceof Node && viewport.contains(event.target)) shield();
  };

  const onKeyDown = (event: Event): void => {
    const key = event as KeyboardEvent;
    if (key.defaultPrevented || key.isComposing) return;
    const viewport = region.getViewport();
    if (!viewport) return;

    if (key.key === "Escape") {
      if (!(key.target instanceof Node) || !viewport.contains(key.target)) return;
      const id = region.getToastId(key.target);
      if (id === null) {
        if (key.target === viewport && restoreOrigin()) key.preventDefault();
        return;
      }
      const toast = toaster.getToast(id);
      if (!toast || toast.state !== "open" || !toast.dismissible) return;
      // Claim the key so a dialog or a popover under the region does not close as well.
      key.preventDefault();
      focusedId = id;
      toaster.dismiss(id);
      return;
    }

    if (!hotkeys.some((hotkey) => matchesHotkey(hotkey, key))) return;
    if (viewport.contains(doc.activeElement)) {
      if (restoreOrigin()) key.preventDefault();
      return;
    }
    if (!region.getRenderedIds().some(isOpen)) return;
    const active = doc.activeElement;
    origin = active instanceof HTMLElement && active !== doc.body ? active : null;
    key.preventDefault();
    focusElement(viewport);
  };

  const unsubscribe = toaster.subscribe(onChange);
  // Capture on the window runs before the document's own listeners, which is where the
  // dismissable layers and the focus scopes of the layers below listen.
  view.addEventListener("keydown", onKeyDown, true);
  view.addEventListener("focusin", onFocusIn, true);
  view.addEventListener("focusout", onFocusOut, true);
  view.addEventListener("pointerdown", onPointerDown, true);

  return () => {
    unsubscribe();
    view.removeEventListener("keydown", onKeyDown, true);
    view.removeEventListener("focusin", onFocusIn, true);
    view.removeEventListener("focusout", onFocusOut, true);
    view.removeEventListener("pointerdown", onPointerDown, true);
    clearTimeout(shieldTimer);
    releaseShield?.();
    releaseShield = null;
    leave();
  };
}
