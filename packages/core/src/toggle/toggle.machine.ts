import { createService, type Service } from "../machine.js";
import { requestControllable, resolveControllable } from "../platform/controllable.js";
import {
  toggleDefaults,
  type ToggleContext,
  type ToggleDataState,
  type ToggleEvent,
  type ToggleProps,
} from "./toggle.types.js";

/** A running toggle machine. */
export type ToggleService = Service<ToggleContext, ToggleProps, ToggleEvent>;

/** The pressed state to render: the controlled `pressed` prop, else the uncontrolled state. */
export function getTogglePressed(context: ToggleContext, props: ToggleProps): boolean {
  return resolveControllable(props.pressed, context.pressed);
}

/** The `data-state` value of a pressed state: `on` or `off`. */
export function getToggleDataState(pressed: boolean): ToggleDataState {
  return pressed ? "on" : "off";
}

function requestPressed(context: ToggleContext, props: ToggleProps, next: boolean): ToggleContext {
  const pressed = requestControllable({
    controlled: props.pressed,
    uncontrolled: context.pressed,
    next,
    onChange: props.onPressedChange,
  });
  return pressed === context.pressed ? context : { ...context, pressed };
}

/**
 * Creates the toggle machine. It holds the uncontrolled pressed state and reports requested
 * changes through `onPressedChange`.
 *
 * @example
 * ```ts
 * const service = createToggleMachine({ id: "bold", defaultPressed: true });
 * service.send({ type: "TOGGLE" });
 * ```
 */
export function createToggleMachine(props: ToggleProps): ToggleService {
  return createService<ToggleContext, ToggleProps, ToggleEvent>({
    props,
    context: (initial) => ({
      pressed: initial.defaultPressed ?? toggleDefaults.defaultPressed,
    }),
    on: (context, event, { props: currentProps }) => {
      switch (event.type) {
        case "TOGGLE":
          if (currentProps.disabled) return context;
          return requestPressed(context, currentProps, !getTogglePressed(context, currentProps));
        case "SET_PRESSED":
          return requestPressed(context, currentProps, event.pressed);
        default: {
          const exhaustive: never = event;
          return exhaustive;
        }
      }
    },
  });
}
