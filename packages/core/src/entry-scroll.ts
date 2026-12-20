import { getPositionerStyle, type Position } from "./platform/position.js";

/** The variable a recipe reads to limit the height of a list, written onto the positioner. */
const AVAILABLE_HEIGHT = "--kimak-available-height";

/** Options of {@link createEntryScroll}. */
export interface EntryScrollOptions {
  /** The positioner part. Its inline style receives the measured variables. */
  positioner: HTMLElement | null | undefined;
  /** The position the machine holds right now. */
  getPosition: () => Position | null;
  /** Scrolls the entry item (the highlighted one) into view. Does nothing without one. */
  scroll: () => void;
}

/** What {@link createEntryScroll} returns. */
export interface EntryScroll {
  /**
   * Runs `send`, which delivers a position to the machine, and for the first call of the opening
   * watches the positioner until that position has been written onto it. Later calls only run
   * `send`: a reposition must not fight the user's own scrolling.
   */
  report: (send: () => void) => void;
  /** Stops watching. Safe to call more than once. */
  stop: () => void;
}

/**
 * Scrolls the entry item of an overlay list into view once the list has its measured size.
 * Internal to the select, dropdown menu, and combobox effects.
 *
 * The entry item (the selected one, or the first or last) takes focus when the effect starts,
 * but the first position of an opening is only measured then: the recipe limits the content with
 * `max-height: var(--kimak-available-height)`, and that variable reaches the positioner after the
 * adapter has rendered the position. Before that the content is as tall as all its items and is
 * not a scroll container, so scrolling the item into view does nothing, and nothing scrolls once
 * the limit arrives. An opening that finds the variable from the previous one already on the
 * positioner is fine, unless the room changed in between.
 *
 * So the first position of the opening is watched: when it is not on the positioner yet, the
 * first write to the positioner's style scrolls the item into view again, once. Only focus is
 * not repeated. The write is observed, not awaited with a timer, because how soon an adapter
 * renders is its own business.
 *
 * @example
 * ```ts
 * const entryScroll = createEntryScroll({
 *   positioner,
 *   getPosition: () => service.getSnapshot().context.position,
 *   scroll: () => scrollSelectEntryIntoView(service),
 * });
 * trackPosition({
 *   anchor,
 *   floating,
 *   onPosition: (position) =>
 *     entryScroll.report(() => service.send({ type: "POSITION", position })),
 * });
 * ```
 */
export function createEntryScroll(options: EntryScrollOptions): EntryScroll {
  const { positioner, getPosition, scroll } = options;
  const Observer = positioner?.ownerDocument.defaultView?.MutationObserver;
  let reported = false;
  let observer: MutationObserver | null = null;

  const stop = (): void => {
    observer?.disconnect();
    observer = null;
  };

  /** Whether the positioner already shows the available height of the position the machine holds. */
  const isApplied = (): boolean => {
    const position = getPosition();
    if (!positioner || !position) return true;
    const expected = getPositionerStyle(position)[AVAILABLE_HEIGHT];
    return positioner.style.getPropertyValue(AVAILABLE_HEIGHT) === String(expected);
  };

  return {
    report: (send) => {
      if (reported || !positioner || !Observer) {
        reported = true;
        send();
        return;
      }
      reported = true;
      // Watch before sending: an adapter that renders synchronously writes during `send`.
      observer = new Observer(() => {
        stop();
        scroll();
      });
      observer.observe(positioner, { attributes: true, attributeFilter: ["style"] });
      send();
      // The position of the last opening is the same and already on the positioner: the item
      // was scrolled to with the right size, and no write will come.
      if (isApplied()) stop();
    },
    stop,
  };
}
