import { trackPosition, type PlacementOptions, type Position } from "../platform/position.js";

/** Room between an arrow and the corners of the content, so the arrow never sits on a rounded corner, in px. */
const ARROW_CORNER_GAP = 4;

/** Options of {@link trackHoverPosition}. */
export interface HoverPositionOptions {
  /** The trigger, which the content is placed against. */
  trigger: HTMLElement;
  /** The fixed-position wrapper that is moved. */
  positioner: HTMLElement;
  /** Returns the arrow, if one is rendered. Read on every measurement. */
  getArrow: () => HTMLElement | null | undefined;
  /** Returns the placement props, already resolved against their defaults. Read on every measurement. */
  getOptions: () => Omit<PlacementOptions, "arrowPadding">;
  /** Called with each new measurement. */
  onPosition: (position: Position) => void;
}

/**
 * Places the positioner next to the trigger and keeps it there, leaving room for an arrow that
 * points at the trigger. Shared by the overlays that open on hover.
 *
 * @returns A cleanup function that stops measuring.
 */
export function trackHoverPosition(options: HoverPositionOptions): () => void {
  return trackPosition({
    anchor: options.trigger,
    floating: options.positioner,
    getOptions: () => {
      const arrow = options.getArrow();
      // `offsetWidth` ignores the rotation a recipe gives the arrow.
      const arrowSize = arrow ? Math.max(arrow.offsetWidth, arrow.offsetHeight) : 0;
      return {
        ...options.getOptions(),
        arrowPadding: arrowSize > 0 ? Math.ceil(arrowSize / 2) + ARROW_CORNER_GAP : 0,
      };
    },
    onPosition: options.onPosition,
  });
}
