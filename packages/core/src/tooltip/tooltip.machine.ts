import { createService, type Service } from "../machine.js";
import { requestControllable, resolveControllable } from "../platform/controllable.js";
import { samePosition } from "../platform/position.js";
import type { TooltipContext, TooltipEvent, TooltipProps } from "./tooltip.types.js";

/** A running tooltip machine. */
export type TooltipService = Service<TooltipContext, TooltipProps, TooltipEvent>;

/** Whether the tooltip is shown. A disabled tooltip is never open, whatever `open` says. */
export function isTooltipOpen(context: TooltipContext, props: TooltipProps): boolean {
  return !props.disabled && resolveControllable(props.open, context.open);
}

function requestOpen(context: TooltipContext, props: TooltipProps, next: boolean): boolean {
  return requestControllable({
    controlled: props.open,
    uncontrolled: context.open,
    next,
    onChange: props.onOpenChange,
  });
}

/**
 * Creates the tooltip machine. It holds the open state (`open` / `defaultOpen` / `onOpenChange`),
 * the measured position, and whether the content is in the DOM. Timers and pointer tracking are
 * not part of it: they belong to the trigger's hover controller (`getTooltipHover`).
 *
 * @example
 * ```ts
 * const service = createTooltipMachine({ id: "save-tip", openDelay: 400 });
 * service.send({ type: "OPEN" });
 * ```
 */
export function createTooltipMachine(props: TooltipProps): TooltipService {
  return createService<TooltipContext, TooltipProps, TooltipEvent>({
    props,
    context: (initial) => ({
      // A disabled tooltip never opens, not even from `defaultOpen`.
      open: (initial.defaultOpen ?? false) && !initial.disabled,
      // `defaultOpen` shows the tooltip without any delay, so it enters like a focus opening.
      instant: true,
      position: null,
      rendered: { content: false },
    }),
    on: (context, event, { props: currentProps }) => {
      switch (event.type) {
        case "OPEN": {
          // Opening an open tooltip again (jitter on the trigger) must not change how it looks.
          if (currentProps.disabled || isTooltipOpen(context, currentProps)) return context;
          const open = requestOpen(context, currentProps, true);
          const instant = event.instant ?? true;
          if (open === context.open && instant === context.instant) return context;
          return { ...context, open, instant };
        }
        case "CLOSE": {
          const open = requestOpen(context, currentProps, false);
          return open === context.open ? context : { ...context, open };
        }
        case "POSITION": {
          if (samePosition(context.position, event.position)) return context;
          return { ...context, position: event.position };
        }
        case "PART_RENDERED": {
          if (context.rendered[event.part] === event.rendered) return context;
          return { ...context, rendered: { ...context.rendered, [event.part]: event.rendered } };
        }
        default: {
          const exhaustive: never = event;
          return exhaustive;
        }
      }
    },
  });
}
