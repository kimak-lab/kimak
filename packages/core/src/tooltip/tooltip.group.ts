import { createDelayGroup } from "../platform/hover-intent.js";

/** Options of {@link createTooltipGroup}. */
export interface TooltipGroupOptions {
  /**
   * The open delay of every tooltip in the group that sets none of its own, in ms.
   * @default 700
   */
  openDelay?: number;
  /**
   * The close delay of every tooltip in the group that sets none of its own, in ms.
   * @default 0
   */
  closeDelay?: number;
  /**
   * How long after the last tooltip of the group closed the next one still opens without its
   * open delay, in ms.
   * @default 300
   */
  skipDelay?: number;
}

/**
 * The tooltips of one provider. They share their delays, skip the open delay while one of them
 * is shown or has just closed, and are never open together. See {@link createTooltipGroup}.
 */
export interface TooltipGroup {
  /** The open delay for tooltips that set none, or `undefined` for the default. */
  readonly openDelay: number | undefined;
  /** The close delay for tooltips that set none, or `undefined` for the default. */
  readonly closeDelay: number | undefined;
  /** Whether a tooltip should open now instead of waiting for its open delay. */
  shouldSkipDelay: () => boolean;
  /**
   * Registers a tooltip as the open one of the group and calls `close` of the member that was
   * open before, at once. `trackTooltip` calls it while a tooltip is open.
   *
   * @param close - Closes the registering tooltip. Called when another member opens.
   * @returns A function that releases the registration. Call it once when the tooltip closes.
   */
  claim: (close: () => void) => () => void;
}

/**
 * Creates the group that a `TooltipProvider` shares between its tooltips: one delay group from
 * the platform (so moving along a toolbar opens each tooltip at once) plus the rule that only
 * one tooltip of the group is open.
 *
 * A group is immutable. An adapter creates it once per provider and creates a new one when the
 * provider's options change. Pass it to the machine as the `group` prop; a tooltip without a
 * group works with its own delays.
 *
 * @example
 * ```ts
 * const group = createTooltipGroup({ openDelay: 400, skipDelay: 200 });
 * const first = createTooltipMachine({ id: "first", group });
 * const second = createTooltipMachine({ id: "second", group });
 * ```
 */
export function createTooltipGroup(options: TooltipGroupOptions = {}): TooltipGroup {
  const delay = createDelayGroup(
    options.skipDelay === undefined ? {} : { skipDelay: options.skipDelay },
  );
  let current: { close: () => void } | null = null;

  return {
    openDelay: options.openDelay,
    closeDelay: options.closeDelay,
    shouldSkipDelay: delay.shouldSkipDelay,
    claim(close) {
      const member = { close };
      const previous = current;
      current = member;
      delay.notifyOpen();
      // Closing the previous member after the swap keeps `current` right when `close` re-enters.
      previous?.close();
      let released = false;
      return () => {
        if (released) return;
        released = true;
        if (current === member) current = null;
        delay.notifyClose();
      };
    },
  };
}
