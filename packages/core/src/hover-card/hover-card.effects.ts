import { getOwnerDocument } from "../platform/dom.js";
import { trackHoverDismiss } from "../hover/hover.dismiss.js";
import { trackHoverPosition } from "../hover/hover.position.js";
import { trackTriggerScroll } from "../hover/hover.scroll.js";
import { getHoverCardHover } from "./hover-card.hover.js";
import type { HoverCardService } from "./hover-card.machine.js";
import { hoverCardDefaults } from "./hover-card.types.js";

/**
 * Behavior for an open hover card: positioning (aware of the arrow), the dismissable layer
 * (Escape and a press outside), closing when an ancestor of the trigger scrolls, and tracking of
 * the focus that moves in and out of the content. Framework-agnostic.
 *
 * Call it once the positioner and content are mounted (for example in a layout effect while
 * open), with the same service that was passed to `connectHoverCard()`, and call the returned
 * cleanup when the card closes or unmounts. There is no focus scope: opening never moves focus
 * and closing returns none. The open and close timers and the pointer tracking between the
 * trigger and the content are not part of it: they belong to the hover controller, which the
 * trigger props drive and which stops with the trigger.
 *
 * @returns A cleanup function that stops every effect.
 */
export function trackHoverCard(service: HoverCardService): () => void {
  const initial = service.getSnapshot().props;
  const doc = getOwnerDocument(initial.getRootNode);
  const trigger = service.refs.trigger ?? null;
  const content = service.refs.content ?? null;
  const positioner = service.refs.positioner ?? null;
  const props = () => service.getSnapshot().props;
  const hover = getHoverCardHover(service);

  const stopDismiss = trackHoverDismiss(doc, {
    getElements: () => [service.refs.content ?? content, service.refs.trigger ?? trigger],
    onDismiss: () => {
      service.send({ type: "CLOSE" });
    },
    closeOnEscape: () => props().closeOnEscape ?? hoverCardDefaults.closeOnEscape,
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
              side: current.side ?? hoverCardDefaults.side,
              align: current.align ?? hoverCardDefaults.align,
              sideOffset: current.sideOffset ?? hoverCardDefaults.sideOffset,
              collisionPadding: current.collisionPadding ?? hoverCardDefaults.collisionPadding,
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

  // `focus` and `blur` do not bubble in every framework, so the content's links are watched
  // through `focusin` and `focusout` on the document. The trigger reports its own focus.
  const isInContent = (target: EventTarget | null): boolean =>
    Boolean(target && (service.refs.content ?? content)?.contains(target as Node));
  const onFocusIn = (event: FocusEvent): void => {
    if (isInContent(event.target)) hover.contentFocusIn();
  };
  const onFocusOut = (event: FocusEvent): void => {
    if (isInContent(event.target)) hover.contentFocusOut(event);
  };
  doc.addEventListener("focusin", onFocusIn);
  doc.addEventListener("focusout", onFocusOut);

  return () => {
    doc.removeEventListener("focusin", onFocusIn);
    doc.removeEventListener("focusout", onFocusOut);
    stopScroll();
    stopPosition();
    stopDismiss();
    hover.stopGrace();
    // The content is leaving the DOM, and a focused element that is removed fires no `focusout`.
    hover.resetContentFocus();
  };
}
