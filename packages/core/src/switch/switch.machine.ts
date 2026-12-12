import { createService, type Service } from "../machine.js";
import { requestControllable, resolveControllable } from "../platform/controllable.js";
import {
  switchDefaults,
  type SwitchContext,
  type SwitchDataState,
  type SwitchEvent,
  type SwitchProps,
} from "./switch.types.js";

/** A running switch machine. */
export type SwitchService = Service<SwitchContext, SwitchProps, SwitchEvent>;

/** Whether the switch is on: the controlled `checked` prop, else the uncontrolled state. */
export function isSwitchChecked(context: SwitchContext, props: SwitchProps): boolean {
  return resolveControllable(props.checked, context.checked);
}

/** The `data-state` value of an on state. */
export function getSwitchDataState(checked: boolean): SwitchDataState {
  return checked ? "checked" : "unchecked";
}

function requestChecked(context: SwitchContext, props: SwitchProps, next: boolean): boolean {
  return requestControllable({
    controlled: props.checked,
    uncontrolled: context.checked,
    next,
    onChange: props.onCheckedChange,
  });
}

function setChecked(context: SwitchContext, props: SwitchProps, next: boolean): SwitchContext {
  const checked = requestChecked(context, props, next);
  return checked === context.checked ? context : { ...context, checked };
}

/**
 * Creates the switch machine. It holds the uncontrolled on state, the state a form reset
 * restores, and the last user toggle. It never touches the DOM: `trackSwitch` mirrors the state
 * onto the hidden input.
 *
 * @example
 * ```ts
 * const service = createSwitchMachine({ id: "wifi", name: "wifi", defaultChecked: true });
 * service.send({ type: "TOGGLE" });
 * ```
 */
export function createSwitchMachine(props: SwitchProps): SwitchService {
  return createService<SwitchContext, SwitchProps, SwitchEvent>({
    props,
    context: (initial) => {
      const checked = initial.defaultChecked ?? switchDefaults.defaultChecked;
      return {
        checked,
        initialChecked: initial.checked ?? checked,
        lastToggle: null,
      };
    },
    on: (context, event, { props: currentProps }) => {
      switch (event.type) {
        case "TOGGLE": {
          if (currentProps.disabled || currentProps.readOnly) return context;
          const next = !isSwitchChecked(context, currentProps);
          const checked = requestChecked(context, currentProps, next);
          return { ...context, checked, lastToggle: { checked: next } };
        }
        case "SET_CHECKED":
          return setChecked(context, currentProps, event.checked);
        case "RESET":
          return setChecked(context, currentProps, context.initialChecked);
        default: {
          const exhaustive: never = event;
          return exhaustive;
        }
      }
    },
  });
}
