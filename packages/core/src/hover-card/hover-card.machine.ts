import { createService, type Service } from "../machine.js";
import { requestControllable, resolveControllable } from "../platform/controllable.js";
import { samePosition } from "../platform/position.js";
import type { HoverCardContext, HoverCardEvent, HoverCardProps } from "./hover-card.types.js";

/** A running hover card machine. */
export type HoverCardService = Service<HoverCardContext, HoverCardProps, HoverCardEvent>;

/** Whether the hover card is shown. A disabled card is never open, whatever `open` says. */
export function isHoverCardOpen(context: HoverCardContext, props: HoverCardProps): boolean {
  return !props.disabled && resolveControllable(props.open, context.open);
}

function requestOpen(context: HoverCardContext, props: HoverCardProps, next: boolean): boolean {
  return requestControllable({
    controlled: props.open,
    uncontrolled: context.open,
    next,
    onChange: props.onOpenChange,
  });
}

/**
 * Creates the hover card machine. It holds the open state (`open` / `defaultOpen` /
 * `onOpenChange`) and the measured position. Timers, pointer tracking, and focus tracking are
 * not part of it: they belong to the trigger's hover controller (`getHoverCardHover`).
 *
 * @example
 * ```ts
 * const service = createHoverCardMachine({ id: "profile-card", openDelay: 400 });
 * service.send({ type: "OPEN" });
 * ```
 */
export function createHoverCardMachine(props: HoverCardProps): HoverCardService {
  return createService<HoverCardContext, HoverCardProps, HoverCardEvent>({
    props,
    context: (initial) => ({
      // A disabled card never opens, not even from `defaultOpen`.
      open: (initial.defaultOpen ?? false) && !initial.disabled,
      position: null,
    }),
    on: (context, event, { props: currentProps }) => {
      switch (event.type) {
        case "OPEN": {
          if (currentProps.disabled || isHoverCardOpen(context, currentProps)) return context;
          const open = requestOpen(context, currentProps, true);
          return open === context.open ? context : { ...context, open };
        }
        case "CLOSE": {
          const open = requestOpen(context, currentProps, false);
          return open === context.open ? context : { ...context, open };
        }
        case "POSITION": {
          if (samePosition(context.position, event.position)) return context;
          return { ...context, position: event.position };
        }
        default: {
          const exhaustive: never = event;
          return exhaustive;
        }
      }
    },
  });
}
