import { hoverCardAnatomy } from "@kimak/spec";
import { createIds } from "../platform/ids.js";
import { getPositionerStyle } from "../platform/position.js";
import { getPresenceState } from "../platform/presence.js";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { getHoverCardHover } from "./hover-card.hover.js";
import { isHoverCardOpen, type HoverCardService } from "./hover-card.machine.js";
import { hoverCardDefaults, type HoverCardAlign, type HoverCardSide } from "./hover-card.types.js";

/** The api of a hover card: its state, the setter, and the props of each part. */
export interface HoverCardApi<T extends PropTypes = DictPropTypes> {
  /** Whether the hover card is shown. Always `false` while it is disabled. */
  open: boolean;
  /** Side after collision handling. Equals the `side` prop until measured. */
  side: HoverCardSide;
  align: HoverCardAlign;
  /** Requests an open state, as a controlled parent would. Opening is ignored while disabled. */
  setOpen: (open: boolean) => void;
  /**
   * Props of the trigger, a link in the default tree. Its handlers drive the open delay, the
   * hoverable content, and the focus. They add no ARIA: a hover card is not announced.
   */
  getTriggerProps: () => T["element"];
  getPositionerProps: () => T["element"];
  getContentProps: () => T["element"];
  getArrowProps: () => T["element"];
}

/** The id of every hover card part, from `props.id` merged with `props.ids`. */
export function getHoverCardIds(props: { id?: string; ids?: Partial<Record<string, string>> }) {
  return {
    ...createIds(props.id ?? "hover-card", hoverCardAnatomy.parts),
    ...props.ids,
  } as Record<(typeof hoverCardAnatomy.parts)[number], string>;
}

/**
 * Connects a hover card service to framework props.
 *
 * The trigger's and the content's handlers belong to the service's hover controller
 * (`getHoverCardHover`): it holds the timers, so they survive re-renders, and it stops them when
 * the trigger leaves the DOM. Adapters only spread the props; the parts need no effect of their
 * own besides `trackHoverCard`, which must receive this same service.
 *
 * @example
 * ```ts
 * const service = createHoverCardMachine({ id: "profile-card" });
 * const api = connectHoverCard(service, identityPropTypes);
 * api.getTriggerProps()["data-state"]; // "closed"
 * ```
 */
export function connectHoverCard<T extends PropTypes>(
  service: HoverCardService,
  normalize: NormalizeProps<T>,
): HoverCardApi<T> {
  const { context, props } = service.getSnapshot();
  const open = isHoverCardOpen(context, props);
  const state = getPresenceState(open);
  const ids = getHoverCardIds(props);
  const position = context.position;
  const side = position?.side ?? props.side ?? hoverCardDefaults.side;
  const align = position?.align ?? props.align ?? hoverCardDefaults.align;
  const dir = props.dir ?? "ltr";
  const hover = getHoverCardHover(service);

  return {
    open,
    side,
    align,
    setOpen: (next) => {
      service.send(next ? { type: "OPEN" } : { type: "CLOSE" });
    },
    getTriggerProps: () =>
      normalize.element({
        ...hoverCardAnatomy.trigger.attrs(),
        id: ids.trigger,
        dir,
        "data-state": state,
        ref: service.ref("trigger", hover.setTriggerMounted),
        onPointerEnter: hover.pointerEnter,
        onPointerLeave: hover.pointerLeave,
        onPointerDown: hover.pointerDown,
        onFocus: hover.focus,
        onBlur: hover.blur,
        onKeyDown: hover.keyDown,
      }),
    getPositionerProps: () =>
      normalize.element({
        ...hoverCardAnatomy.positioner.attrs(),
        id: ids.positioner,
        dir,
        "data-state": state,
        "data-side": side,
        "data-align": align,
        style: getPositionerStyle(position),
        ref: service.ref("positioner"),
      }),
    getContentProps: () =>
      normalize.element({
        ...hoverCardAnatomy.content.attrs(),
        id: ids.content,
        dir,
        "data-state": state,
        "data-side": side,
        "data-align": align,
        ref: service.ref("content"),
        onPointerEnter: hover.contentPointerEnter,
        onPointerLeave: hover.contentPointerLeave,
        onPointerDown: hover.contentPointerDown,
      }),
    getArrowProps: () =>
      normalize.element({
        ...hoverCardAnatomy.arrow.attrs(),
        id: ids.arrow,
        dir,
        "aria-hidden": true,
        "data-side": side,
        "data-align": align,
        ref: service.ref("arrow"),
      }),
  };
}
