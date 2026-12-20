import { createService, type Service } from "../machine.js";
import { requestControllable, resolveControllable } from "../platform/controllable.js";
import { getPresenceState } from "../platform/presence.js";
import {
  collapsibleDefaults,
  type CollapsibleContext,
  type CollapsibleDataState,
  type CollapsibleEvent,
  type CollapsibleProps,
} from "./collapsible.types.js";

/** A running collapsible machine. */
export type CollapsibleService = Service<CollapsibleContext, CollapsibleProps, CollapsibleEvent>;

/** Whether the collapsible is open: the controlled `open` prop, else the uncontrolled state. */
export function isCollapsibleOpen(context: CollapsibleContext, props: CollapsibleProps): boolean {
  return resolveControllable(props.open, context.open);
}

/** The `data-state` value of an open state. */
export function getCollapsibleDataState(open: boolean): CollapsibleDataState {
  return getPresenceState(open);
}

function requestOpen(
  context: CollapsibleContext,
  props: CollapsibleProps,
  next: boolean,
): CollapsibleContext {
  const open = requestControllable({
    controlled: props.open,
    uncontrolled: context.open,
    next,
    onChange: props.onOpenChange,
  });
  return open === context.open ? context : { ...context, open };
}

/**
 * Creates the collapsible machine. It holds the uncontrolled open state and whether the content
 * is in the DOM. It never touches the DOM: `trackCollapsibleContent` measures the content.
 *
 * @example
 * ```ts
 * const service = createCollapsibleMachine({ id: "details", defaultOpen: true });
 * service.send({ type: "TOGGLE" });
 * ```
 */
export function createCollapsibleMachine(props: CollapsibleProps): CollapsibleService {
  return createService<CollapsibleContext, CollapsibleProps, CollapsibleEvent>({
    props,
    context: (initial) => ({
      open: initial.defaultOpen ?? collapsibleDefaults.defaultOpen,
      contentRendered: false,
    }),
    on: (context, event, { props: currentProps }) => {
      switch (event.type) {
        case "TOGGLE":
          if (currentProps.disabled) return context;
          return requestOpen(context, currentProps, !isCollapsibleOpen(context, currentProps));
        case "SET_OPEN":
          return requestOpen(context, currentProps, event.open);
        case "CONTENT_RENDERED":
          return context.contentRendered === event.rendered
            ? context
            : { ...context, contentRendered: event.rendered };
        default: {
          const exhaustive: never = event;
          return exhaustive;
        }
      }
    },
  });
}
