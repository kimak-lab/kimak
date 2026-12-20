import { trackDismissableLayer } from "../platform/dismiss.js";

/** Options of {@link trackHoverDismiss}. */
export interface HoverDismissOptions {
  /** The elements that belong to the overlay. Read on every event, so they may mount later. */
  getElements: () => Array<Element | null | undefined>;
  /** Whether Escape closes the overlay. Read on every key press. */
  closeOnEscape: () => boolean;
  /** Called on Escape and on a press outside the overlay. */
  onDismiss: () => void;
}

/**
 * Registers the dismissable layer of an overlay that opens on hover: Escape and a press outside
 * close it. Focus moving elsewhere is not a dismissal here, the component's own focus handling
 * decides. The layer stays registered for it, so a modal layer below still sees the event.
 *
 * Outside dismissal is always on: a layer that refuses it would stop a press from reaching the
 * layers below it (a dialog under the overlay).
 *
 * @returns A cleanup function that unregisters the layer.
 */
export function trackHoverDismiss(doc: Document, options: HoverDismissOptions): () => void {
  return trackDismissableLayer(doc, {
    getElements: options.getElements,
    onDismiss: (reason) => {
      if (reason === "focus-outside") return;
      options.onDismiss();
    },
    closeOnEscape: options.closeOnEscape,
    closeOnInteractOutside: true,
  });
}
