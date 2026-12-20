import { tooltipAnatomy } from "@kimak/spec";
import { createIds } from "../platform/ids.js";
import { dataIf } from "../types.js";
import { getPositionerStyle } from "../platform/position.js";
import { getPresenceState } from "../platform/presence.js";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { getTooltipHover } from "./tooltip.hover.js";
import { isTooltipOpen, type TooltipService } from "./tooltip.machine.js";
import { tooltipDefaults, type TooltipAlign, type TooltipSide } from "./tooltip.types.js";

/** The api of a tooltip: its state, the setter, and the props of each part. */
export interface TooltipApi<T extends PropTypes = DictPropTypes> {
  /** Whether the tooltip is shown. Always `false` while it is disabled. */
  open: boolean;
  /** Whether the open tooltip skipped the open delay. The content shows it as `data-instant`. */
  instant: boolean;
  /** Side after collision handling. Equals the `side` prop until measured. */
  side: TooltipSide;
  align: TooltipAlign;
  /** Requests an open state, as a controlled parent would. Opening is ignored while disabled. */
  setOpen: (open: boolean) => void;
  /** Props of the trigger. Its handlers drive the open delay, the hoverable content, and the focus. */
  getTriggerProps: () => T["button"];
  getPositionerProps: () => T["element"];
  getContentProps: () => T["element"];
  getArrowProps: () => T["element"];
}

/** The id of every tooltip part, from `props.id` merged with `props.ids`. */
export function getTooltipIds(props: { id?: string; ids?: Partial<Record<string, string>> }) {
  return {
    ...createIds(props.id ?? "tooltip", tooltipAnatomy.parts),
    ...props.ids,
  } as Record<(typeof tooltipAnatomy.parts)[number], string>;
}

/**
 * Connects a tooltip service to framework props.
 *
 * The trigger's handlers belong to the service's hover controller (`getTooltipHover`): it holds
 * the timers, so they survive re-renders, and it stops them when the trigger leaves the DOM.
 * Adapters only spread the props; the parts need no effect of their own besides `trackTooltip`.
 *
 * @example
 * ```ts
 * const service = createTooltipMachine({ id: "save-tip" });
 * const api = connectTooltip(service, identityPropTypes);
 * api.getTriggerProps()["aria-describedby"]; // undefined while closed
 * ```
 */
export function connectTooltip<T extends PropTypes>(
  service: TooltipService,
  normalize: NormalizeProps<T>,
): TooltipApi<T> {
  const { context, props } = service.getSnapshot();
  const open = isTooltipOpen(context, props);
  const state = getPresenceState(open);
  const ids = getTooltipIds(props);
  const position = context.position;
  const side = position?.side ?? props.side ?? tooltipDefaults.side;
  const align = position?.align ?? props.align ?? tooltipDefaults.align;
  const dir = props.dir ?? "ltr";
  const hover = getTooltipHover(service);

  return {
    open,
    instant: open && context.instant,
    side,
    align,
    setOpen: (next) => {
      service.send(next ? { type: "OPEN", instant: true } : { type: "CLOSE" });
    },
    getTriggerProps: () =>
      normalize.button({
        ...tooltipAnatomy.trigger.attrs(),
        id: ids.trigger,
        dir,
        type: "button",
        "data-state": state,
        "aria-describedby": open && context.rendered.content ? ids.content : undefined,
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
        ...tooltipAnatomy.positioner.attrs(),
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
        ...tooltipAnatomy.content.attrs(),
        id: ids.content,
        dir,
        role: "tooltip",
        "data-state": state,
        "data-instant": dataIf(open && context.instant),
        "data-side": side,
        "data-align": align,
        // The content is the target of `aria-describedby`: the reference exists only while it is in the DOM.
        ref: service.ref("content", (rendered) => {
          service.send({ type: "PART_RENDERED", part: "content", rendered });
        }),
        onPointerEnter: hover.contentPointerEnter,
        onPointerLeave: hover.contentPointerLeave,
      }),
    getArrowProps: () =>
      normalize.element({
        ...tooltipAnatomy.arrow.attrs(),
        id: ids.arrow,
        dir,
        "aria-hidden": true,
        "data-side": side,
        "data-align": align,
        ref: service.ref("arrow"),
      }),
  };
}
