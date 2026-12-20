import { createEntryScroll } from "../entry-scroll.js";
import { trackDismissableLayer } from "../platform/dismiss.js";
import { getOwnerDocument } from "../platform/dom.js";
import { announce } from "../platform/live-region.js";
import { trackPosition } from "../platform/position.js";
import {
  applyComboboxEntry,
  reportComboboxItems,
  scrollComboboxHighlightIntoView,
} from "./combobox.dom.js";
import type { ComboboxService } from "./combobox.machine.js";
import { getComboboxPlacement } from "./combobox.placement.js";
import { comboboxDefaults } from "./combobox.types.js";

/**
 * Behavior for an open list. Framework-agnostic.
 *
 * Call it once the positioner and the content are mounted (a layout effect while open, started
 * from the positioner), on the service of the combobox. It starts, in this order:
 *
 * 1. A dismissable layer over the control and the content: a press or a focus move outside, and
 *    Escape as a fallback for when focus is not in the input (the input handles Escape itself
 *    and keeps the layers below, a dialog around the combobox, from also closing). A press on
 *    the control, the trigger included, is not outside.
 * 2. Positioning against the control, with `--kimak-anchor-width` and the other variables, so
 *    the list is as wide as the whole control.
 * 3. The items: read from the DOM now and whenever the list changes, which drives `api.empty`,
 *    the label cache for the input text, and the highlight the user's typing asked for
 *    (`autoHighlight`), because the consumer renders the items for the new text after the text
 *    arrives. A mutation burst is one read.
 * 4. The pending highlight entry: the selected item, or the first or last enabled item.
 * 5. The highlighted item is kept in view, except when the pointer set the highlight. The first
 *    position of the opening is not on the positioner yet when the entry is highlighted, so the
 *    list has no height limit and nothing to scroll: once that position has been written, the
 *    highlighted item is scrolled into view again, once.
 * 6. The text of the empty part is announced once through the shared live region when it
 *    appears: an element inserted already holding its text is not reliably announced as a live
 *    region.
 *
 * There is no focus trap, no focus scope, no scroll lock, and nothing is made inert: focus
 * never leaves the input, so a combobox inside a modal dialog does not disturb the dialog's
 * trap, and the page stays interactive. A popup portalled to `body` while the dialog is open
 * is not inert, because only the elements present when the dialog opened are marked.
 *
 * It runs when `open` turns false, so the page is usable again while an exit animation plays.
 *
 * @returns A cleanup function that stops every effect.
 *
 * @example
 * ```ts
 * const stop = trackCombobox(service);
 * // when the list closes
 * stop();
 * ```
 */
export function trackCombobox(service: ComboboxService): () => void {
  const props = () => service.getSnapshot().props;
  const doc = getOwnerDocument(props().getRootNode);
  const control = service.refs.control ?? null;
  const content = service.refs.content ?? null;
  const positioner = service.refs.positioner ?? null;
  const stops: Array<() => void> = [];
  let stopped = false;

  stops.push(
    trackDismissableLayer(doc, {
      getElements: () => [service.refs.control ?? control, service.refs.content ?? content],
      onDismiss: (reason) => {
        // Escape that reaches the layer came from outside the input; a press or a focus move
        // outside means that focus is leaving. The layer always dismisses on outside
        // interaction: focus drives the list, so a list that outlived focus could not be used.
        service.send({ type: "CLOSE", leaving: reason !== "escape" });
      },
      closeOnEscape: () => props().closeOnEscape ?? comboboxDefaults.closeOnEscape,
    }),
  );

  const entryScroll = createEntryScroll({
    positioner,
    getPosition: () => service.getSnapshot().context.position,
    scroll: () => {
      // The pointer is over the item already, and scrolling under it would move the highlight.
      if (service.getSnapshot().context.highlightSource === "pointer") return;
      scrollComboboxHighlightIntoView(service);
    },
  });
  stops.push(entryScroll.stop);

  if (control && positioner) {
    stops.push(
      trackPosition({
        anchor: control,
        floating: positioner,
        getOptions: () => ({ ...getComboboxPlacement(props()), dir: props().dir }),
        onPosition: (position) => {
          entryScroll.report(() => {
            service.send({ type: "POSITION", position });
          });
        },
      }),
    );
  }

  // Everything that follows the DOM of the list. The observer batches a mutation burst into one
  // read, and the read applies the pending highlight, so a list that arrives late is highlighted.
  const readItems = () => {
    if (stopped) return;
    reportComboboxItems(service);
    applyComboboxEntry(service);
  };
  const Observer = doc.defaultView?.MutationObserver;
  const observer = content && Observer ? new Observer(readItems) : null;
  observer?.observe(content as HTMLElement, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  stops.push(() => {
    observer?.disconnect();
  });

  let edits = service.getSnapshot().context.edits;
  let highlighted = service.getSnapshot().context.highlightedValue;
  let announced: HTMLElement | null = null;
  stops.push(
    service.subscribe(() => {
      const { context } = service.getSnapshot();

      // The user typed. The consumer re-renders the items for the new text, usually before the
      // end of this task and always before the next one; a microtask is late enough for a
      // framework that renders in one, and the observer covers a list that changes later.
      if (context.edits !== edits) {
        edits = context.edits;
        queueMicrotask(readItems);
      }

      if (context.highlightedValue !== highlighted) {
        highlighted = context.highlightedValue;
        // The pointer is over the item already, and scrolling under it would move the highlight.
        if (highlighted !== null && context.highlightSource !== "pointer") {
          scrollComboboxHighlightIntoView(service);
        }
      }

      const empty = service.refs.empty ?? null;
      if (empty !== announced) {
        announced = empty;
        const text = empty?.textContent?.trim();
        if (text) announce(text, "polite", doc);
      }
    }),
  );

  readItems();

  return () => {
    if (stopped) return;
    stopped = true;
    for (const stop of stops.reverse()) stop();
  };
}
