import { createService, type Service } from "../machine.js";
import { requestControllable, resolveControllable } from "../platform/controllable.js";
import type { DialogContext, DialogEvent, DialogProps } from "./dialog.types.js";

/** A running dialog machine. */
export type DialogService = Service<DialogContext, DialogProps, DialogEvent>;

/** Whether the dialog is open: the controlled `open` prop when set, else the machine state. */
export function isDialogOpen(context: DialogContext, props: DialogProps): boolean {
  return resolveControllable(props.open, context.open);
}

function requestOpen(context: DialogContext, props: DialogProps, next: boolean): DialogContext {
  const open = requestControllable({
    controlled: props.open,
    uncontrolled: context.open,
    next,
    onChange: props.onOpenChange,
  });
  return open === context.open ? context : { ...context, open };
}

/**
 * Creates the dialog machine. It holds the open state and which optional parts are rendered;
 * `connect()` turns that into part props and `trackDialog()` adds the behavior while it is open.
 *
 * @example
 * ```ts
 * const service = createDialogMachine({ id: "settings", onOpenChange: console.log });
 * service.send({ type: "OPEN" });
 * ```
 */
export function createDialogMachine(props: DialogProps): DialogService {
  return createService<DialogContext, DialogProps, DialogEvent>({
    props,
    context: (initial) => ({
      open: initial.defaultOpen ?? false,
      rendered: { content: false, title: false, description: false },
    }),
    on: (context, event, { props: currentProps }) => {
      switch (event.type) {
        case "OPEN":
          return requestOpen(context, currentProps, true);
        case "CLOSE":
          return requestOpen(context, currentProps, false);
        case "TOGGLE":
          return requestOpen(context, currentProps, !isDialogOpen(context, currentProps));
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
