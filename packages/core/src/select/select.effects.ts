import { createEntryScroll } from "../entry-scroll.js";
import { trackDismissableLayer } from "../platform/dismiss.js";
import { getOwnerDocument } from "../platform/dom.js";
import { trackFocusScope } from "../platform/focus.js";
import { markOthersInert } from "../platform/inert.js";
import { trackPosition } from "../platform/position.js";
import { lockScroll } from "../platform/scroll-lock.js";
import { getSelectController } from "./select.controller.js";
import {
  focusSelectEntry,
  reportSelectItemTexts,
  scrollSelectEntryIntoView,
} from "./select.dom.js";
import type { SelectService } from "./select.machine.js";
import { getSelectPlacement } from "./select.placement.js";
import { selectDefaults } from "./select.types.js";

/**
 * Behavior for an open list. Framework-agnostic.
 *
 * Call it once the positioner and content are mounted (a layout effect while open), on the
 * service of the select. It starts, in this order:
 *
 * 0. A focus scope on the content that does not trap and moves no focus. It only pauses the trap
 *    of a layer around the select (a modal dialog it was opened from), which would otherwise
 *    pull focus out of the portalled list. It is released last.
 * 1. A dismissable layer: Escape, and a press or focus move outside. A press on the trigger is
 *    not outside, so the trigger's own click toggles the list.
 * 2. Positioning against the trigger, with `--kimak-anchor-width` and the other variables.
 * 3. The text of the items: read from the DOM now and whenever the list changes, so the trigger
 *    keeps showing the label of the selected value after the list is gone.
 * 4. Focus: the selected item when there is an enabled one (scrolled into view), else what the
 *    opening event asked (`entry`): the content, or the first or last enabled item. The first
 *    position of the opening is not on the positioner yet, so the list has no height limit and
 *    nothing to scroll: once that position has been written, the highlighted item is scrolled
 *    into view again, once. Focus is not moved again.
 * 5. While `modal`: the page scroll is locked and everything outside the list is made inert.
 *
 * There is no focus trap: Tab is handled by the content's keyboard handler. The cleanup stops
 * everything in the opposite order and returns focus to the trigger when focus is inside the list
 * or has fallen to `body`. After a press outside a non-modal list focus stays where the user put
 * it. It runs when `open` turns false, so the page is usable again while an exit animation plays.
 *
 * `modal` is read once, when the list opens.
 *
 * @returns A cleanup function that stops every effect.
 *
 * @example
 * ```ts
 * const stop = trackSelect(service);
 * // when the list closes
 * stop();
 * ```
 */
export function trackSelect(service: SelectService): () => void {
  const props = () => service.getSnapshot().props;
  const doc = getOwnerDocument(props().getRootNode);
  const controller = getSelectController(service);
  const trigger = service.refs.trigger ?? null;
  const content = service.refs.content ?? null;
  const positioner = service.refs.positioner ?? null;
  const modal = props().modal ?? selectDefaults.modal;
  let interactedOutside = false;
  let pressedOutside = false;
  let returnTarget: HTMLElement | null = null;

  const stops: Array<() => void> = [];

  // The list is portalled out of the layer it was opened from. A trapping scope around it (a
  // modal dialog) would pull focus back out of the list, so the list takes the top of the scope
  // stack without trapping or moving focus. It is the first entry, so it is released last: the
  // dialog's trap resumes only after focus has returned to the trigger inside it.
  if (content) stops.push(trackFocusScope(content, { initialFocus: false, returnFocus: false }));

  stops.push(
    trackDismissableLayer(doc, {
      getElements: () => [service.refs.content ?? content, service.refs.trigger ?? trigger],
      onDismiss: (reason) => {
        if (reason !== "escape") interactedOutside = true;
        if (reason === "pointer-outside") pressedOutside = true;
        service.send({ type: "CLOSE" });
      },
      closeOnEscape: () => props().closeOnEscape ?? selectDefaults.closeOnEscape,
      closeOnInteractOutside: () =>
        props().closeOnInteractOutside ?? selectDefaults.closeOnInteractOutside,
      // A press outside a modal list must not also dismiss the layers below it.
      modal,
    }),
  );

  const entryScroll = createEntryScroll({
    positioner,
    getPosition: () => service.getSnapshot().context.position,
    scroll: () => {
      scrollSelectEntryIntoView(service);
    },
  });
  stops.push(entryScroll.stop);

  const anchor = trigger;
  const floating = positioner;
  if (anchor && floating) {
    stops.push(
      trackPosition({
        anchor,
        floating,
        getOptions: () => ({ ...getSelectPlacement(props()), dir: props().dir }),
        onPosition: (position) => {
          entryScroll.report(() => {
            service.send({ type: "POSITION", position });
          });
        },
      }),
    );
  }

  // The trigger shows the text of the selected item. The list is gone once it closes, so the
  // texts are read while it is here: now, and whenever the list changes (items added, a
  // translated label). A mutation burst is one read: the observer batches it.
  reportSelectItemTexts(service);
  const Observer = doc.defaultView?.MutationObserver;
  const observer = content && Observer ? new Observer(() => reportSelectItemTexts(service)) : null;
  observer?.observe(content as HTMLElement, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  stops.push(() => {
    observer?.disconnect();
  });

  focusSelectEntry(service, service.getSnapshot().context.entry);

  // A list opened without its trigger in the DOM (controlled) still gives focus back to whatever had it.
  const opener = doc.activeElement instanceof HTMLElement ? doc.activeElement : null;
  stops.push(() => {
    // After a press elsewhere on a non-modal list focus belongs to what the user pressed. A
    // modal list has nothing else to focus, so focus returns.
    if (interactedOutside && !modal) return;
    returnTarget = service.refs.trigger ?? trigger ?? opener;
    const target = returnTarget;
    if (!target || !target.isConnected) return;
    const active = doc.activeElement;
    // Focus the user moved on purpose stays; focus inside the list, or lost to `body`, returns.
    const list = service.refs.content ?? content;
    if (active && active !== doc.body && !list?.contains(active)) return;
    target.focus({ preventScroll: true });
  });

  if (modal) {
    stops.push(lockScroll(doc));
    if (content) stops.push(markOthersInert(content));
  }

  // The first to stop, so the typeahead timer is gone before focus returns.
  stops.push(() => {
    controller.dispose();
  });

  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    for (const stop of stops.reverse()) stop();
    const target = returnTarget;

    // The close runs on the pointer down, so the focus return above happens before the browser
    // handles the press itself: pressing on something that cannot take focus blurs it again.
    // Look once more after that, and only move focus when it was lost.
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
