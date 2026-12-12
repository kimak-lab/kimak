import { trackDismissableLayer } from "../platform/dismiss.js";
import { getOwnerDocument } from "../platform/dom.js";
import { trackFocusScope } from "../platform/focus.js";
import { markOthersInert } from "../platform/inert.js";
import { lockScroll } from "../platform/scroll-lock.js";
import type { DialogService } from "./dialog.machine.js";
import { dialogVariant, getDialogBehavior, type DialogVariant } from "./dialog.variant.js";

/**
 * Behavior for an open dialog. Framework-agnostic.
 *
 * It starts, in this order:
 *
 * 1. A dismissable layer: Escape and a press or focus move outside the content and the trigger,
 *    each honoring its prop and the variant's defaults. A modal layer shields the layers below.
 * 2. A focus scope. Focus moves in (`initialFocus`, else the variant's `getInitialFocus`, else
 *    the first tabbable element, else the content). While `modal`, the scope also traps Tab. It
 *    starts before anything is made inert, so it records the element that had focus.
 * 3. While `modal`: the page scroll is locked, then everything outside the content is made inert.
 *
 * The cleanup releases them in the opposite order, so the trigger is no longer inert when focus
 * returns to it (`finalFocus`, else the trigger, else the element that had focus when the dialog
 * opened). It runs when `open` turns false, so the page is usable again while an exit animation
 * plays. Nested dialogs work because the layer stack, the focus scope stack, the scroll lock
 * count and the inert marks of the platform are all shared and counted.
 *
 * `modal` is read once, when the dialog opens. Call it once the content is mounted (a layout
 * effect while open), and call the returned cleanup when the dialog closes or unmounts.
 *
 * @param variant - What a component built on the dialog changes. Defaults to the plain dialog.
 * @returns A cleanup function that stops every effect.
 *
 * @example
 * ```ts
 * const stop = trackDialog(service);
 * // when the dialog closes
 * stop();
 * ```
 */
export function trackDialog(
  service: DialogService,
  variant: DialogVariant = dialogVariant,
): () => void {
  const props = () => service.getSnapshot().props;
  const doc = getOwnerDocument(props().getRootNode);
  const trigger = service.refs.trigger ?? null;
  const content = service.refs.content ?? null;
  const { modal } = getDialogBehavior(props(), variant);
  // A dialog opened without its trigger (from a menu item, or controlled) still gives focus
  // back to whatever had it.
  const opener = doc.activeElement instanceof HTMLElement ? doc.activeElement : null;
  let interactedOutside = false;
  let pressedOutside = false;
  let returnTarget: HTMLElement | null = null;

  // The layer goes first: when focus moves into this dialog, the dialogs below it must already
  // be shielded, or the move would count as a focus outside them and close them.
  const stops: Array<() => void> = [
    trackDismissableLayer(doc, {
      getElements: () => [service.refs.content ?? content, service.refs.trigger ?? trigger],
      onDismiss: (reason) => {
        if (reason !== "escape") interactedOutside = true;
        if (reason === "pointer-outside") pressedOutside = true;
        service.send({ type: "CLOSE" });
      },
      closeOnEscape: () => getDialogBehavior(props(), variant).closeOnEscape,
      closeOnInteractOutside: () => getDialogBehavior(props(), variant).closeOnInteractOutside,
      // A press outside an inner dialog must not also dismiss the dialogs below it.
      modal,
    }),
  ];

  if (content) {
    // The scope records the element that had focus, so it starts before anything is made inert.
    stops.push(
      trackFocusScope(content, {
        trap: modal,
        initialFocus: () => props().initialFocus?.() ?? variant.getInitialFocus?.(service) ?? null,
        returnFocus: () => {
          // A non-modal dialog dismissed by a press elsewhere leaves focus where the user put
          // it. A modal one has nothing else to focus, so focus returns.
          if (interactedOutside && !modal) return null;
          returnTarget = props().finalFocus?.() ?? service.refs.trigger ?? trigger ?? opener;
          return returnTarget;
        },
      }),
    );
  }

  if (modal) {
    stops.push(lockScroll(doc));
    if (content) stops.push(markOthersInert(content));
  }

  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    for (const stop of stops.reverse()) stop();
    const target = returnTarget;

    // The close runs on the pointer down, so the focus return above happens before the browser
    // handles the press itself: pressing on something that cannot take focus (the overlay) then
    // blurs it again. Look once more after that, and only move focus when it was lost.
    if (modal && pressedOutside && target) {
      setTimeout(() => {
        const active = doc.activeElement;
        if ((!active || active === doc.body) && target.isConnected) {
          target.focus({ preventScroll: true });
        }
      }, 0);
    }
  };
}
