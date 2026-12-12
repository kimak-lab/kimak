import { trackDismissableLayer } from "../platform/dismiss.js";
import { getOwnerDocument } from "../platform/dom.js";
import { trackFocusScope } from "../platform/focus.js";
import { trackPosition } from "../platform/position.js";
import type { PopoverService } from "./popover.machine.js";
import { popoverDefaults } from "./popover.types.js";

/**
 * Behavior for an open popover: a dismissable layer (Escape, pointer and focus
 * outside), positioning, and a non-trapping focus scope (initial focus and
 * focus return). Framework-agnostic.
 *
 * Call it once the positioner and content are mounted (for example in a
 * layout effect while open), and call the returned cleanup when the popover
 * closes or unmounts. Focus moves into the content on start and returns to
 * the trigger on cleanup, unless the popover was dismissed by an interaction
 * outside it.
 *
 * @returns A cleanup function that stops every effect.
 */
export function trackPopover(service: PopoverService): () => void {
  const initial = service.getSnapshot().props;
  const doc = getOwnerDocument(initial.getRootNode);
  const trigger = service.refs.trigger ?? null;
  const content = service.refs.content ?? null;
  const positioner = service.refs.positioner ?? null;
  let interactedOutside = false;

  const props = () => service.getSnapshot().props;

  const stopDismiss = trackDismissableLayer(doc, {
    getElements: () => [service.refs.content ?? content, service.refs.trigger ?? trigger],
    onDismiss: (reason) => {
      if (reason !== "escape") interactedOutside = true;
      service.send({ type: "CLOSE" });
    },
    closeOnEscape: () => props().closeOnEscape ?? popoverDefaults.closeOnEscape,
    closeOnInteractOutside: () =>
      props().closeOnInteractOutside ?? popoverDefaults.closeOnInteractOutside,
  });

  const stopPosition =
    trigger && positioner
      ? trackPosition({
          anchor: trigger,
          floating: positioner,
          getOptions: () => {
            const current = props();
            return {
              side: current.side ?? popoverDefaults.side,
              align: current.align ?? popoverDefaults.align,
              sideOffset: current.sideOffset ?? popoverDefaults.sideOffset,
              collisionPadding: current.collisionPadding ?? popoverDefaults.collisionPadding,
              dir: current.dir,
            };
          },
          onPosition: (position) => {
            service.send({ type: "POSITION", position });
          },
        })
      : () => {};

  // Non-modal: focus moves in but is not trapped. A dismissal caused by an
  // interaction outside leaves focus where the user put it.
  const stopFocus = content
    ? trackFocusScope(content, {
        returnFocus: () => (interactedOutside ? null : (service.refs.trigger ?? trigger)),
      })
    : () => {};

  return () => {
    stopPosition();
    stopDismiss();
    stopFocus();
  };
}
