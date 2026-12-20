import { getOwnerDocument } from "../platform/dom.js";
import { trackHoverDismiss } from "../hover/hover.dismiss.js";
import { trackHoverPosition } from "../hover/hover.position.js";
import { trackTriggerScroll } from "../hover/hover.scroll.js";
import { getTooltipHover } from "./tooltip.hover.js";
import type { TooltipService } from "./tooltip.machine.js";
import { tooltipDefaults } from "./tooltip.types.js";

/**
 * Behavior for an open tooltip: positioning (aware of the arrow), the dismissable layer (Escape
 * and a press outside), closing when an ancestor of the trigger scrolls, and the tooltip's place
 * in its group (only one tooltip of a group is open, and the group learns when it opens and
 * closes). Framework-agnostic.
 *
 * Call it once the positioner and content are mounted (for example in a layout effect while
 * open), and call the returned cleanup when the tooltip closes or unmounts. There is no focus
 * scope: focus never leaves the trigger. The open and close timers and the pointer tracking
 * between the trigger and the content are not part of it: they belong to the hover controller,
 * which the trigger props drive and which stops with the trigger.
 *
 * @returns A cleanup function that stops every effect.
 */
export function trackTooltip(service: TooltipService): () => void {
  const initial = service.getSnapshot().props;
  const doc = getOwnerDocument(initial.getRootNode);
  const trigger = service.refs.trigger ?? null;
  const content = service.refs.content ?? null;
  const positioner = service.refs.positioner ?? null;
  const props = () => service.getSnapshot().props;

  const releaseGroup = initial.group?.claim(() => {
    service.send({ type: "CLOSE" });
  });

  const stopDismiss = trackHoverDismiss(doc, {
    getElements: () => [service.refs.content ?? content, service.refs.trigger ?? trigger],
    onDismiss: () => {
      service.send({ type: "CLOSE" });
    },
    closeOnEscape: () => props().closeOnEscape ?? tooltipDefaults.closeOnEscape,
  });

  const stopPosition =
    trigger && positioner
      ? trackHoverPosition({
          trigger,
          positioner,
          getArrow: () => service.refs.arrow,
          getOptions: () => {
            const current = props();
            return {
              side: current.side ?? tooltipDefaults.side,
              align: current.align ?? tooltipDefaults.align,
              sideOffset: current.sideOffset ?? tooltipDefaults.sideOffset,
              collisionPadding: current.collisionPadding ?? tooltipDefaults.collisionPadding,
              dir: current.dir,
            };
          },
          onPosition: (position) => {
            service.send({ type: "POSITION", position });
          },
        })
      : () => {};

  const stopScroll = trackTriggerScroll(doc, {
    trigger,
    getTrigger: () => service.refs.trigger,
    onMoved: () => {
      service.send({ type: "CLOSE" });
    },
  });

  const hover = getTooltipHover(service);

  return () => {
    stopScroll();
    stopPosition();
    stopDismiss();
    hover.stopGrace();
    releaseGroup?.();
  };
}
