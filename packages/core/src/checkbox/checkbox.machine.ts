import { createService, type Service } from "../machine.js";
import { requestControllable, resolveControllable } from "../platform/controllable.js";
import {
  checkboxDefaults,
  type CheckboxCheckedState,
  type CheckboxContext,
  type CheckboxDataState,
  type CheckboxEvent,
  type CheckboxProps,
} from "./checkbox.types.js";

/** A running checkbox machine. */
export type CheckboxService = Service<CheckboxContext, CheckboxProps, CheckboxEvent>;

/** The checked state to render: the controlled `checked` prop, else the uncontrolled state. */
export function getCheckboxChecked(
  context: CheckboxContext,
  props: CheckboxProps,
): CheckboxCheckedState {
  return resolveControllable(props.checked, context.checked);
}

/**
 * The state a toggle moves to: checked becomes unchecked; unchecked and indeterminate become
 * checked.
 */
export function getCheckboxNextChecked(checked: CheckboxCheckedState): boolean {
  return checked !== true;
}

/** The `data-state` value of a checked state. */
export function getCheckboxDataState(checked: CheckboxCheckedState): CheckboxDataState {
  if (checked === "indeterminate") return "indeterminate";
  return checked ? "checked" : "unchecked";
}

function requestChecked(
  context: CheckboxContext,
  props: CheckboxProps,
  next: CheckboxCheckedState,
): CheckboxCheckedState {
  return requestControllable({
    controlled: props.checked,
    uncontrolled: context.checked,
    next,
    onChange: props.onCheckedChange,
  });
}

function setChecked(
  context: CheckboxContext,
  props: CheckboxProps,
  next: CheckboxCheckedState,
): CheckboxContext {
  const checked = requestChecked(context, props, next);
  return checked === context.checked ? context : { ...context, checked };
}

/**
 * Creates the checkbox machine. It holds the uncontrolled checked state, the state a form reset
 * restores, and the last user toggle. It never touches the DOM: `trackCheckbox` mirrors the state
 * onto the hidden input.
 *
 * @example
 * ```ts
 * const service = createCheckboxMachine({ id: "terms", name: "terms", defaultChecked: true });
 * service.send({ type: "TOGGLE" });
 * ```
 */
export function createCheckboxMachine(props: CheckboxProps): CheckboxService {
  return createService<CheckboxContext, CheckboxProps, CheckboxEvent>({
    props,
    context: (initial) => {
      const checked = initial.defaultChecked ?? checkboxDefaults.defaultChecked;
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
          const next = getCheckboxNextChecked(getCheckboxChecked(context, currentProps));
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
