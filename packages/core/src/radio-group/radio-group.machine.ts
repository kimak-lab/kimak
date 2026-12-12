import { createService, type Service, type Snapshot } from "../machine.js";
import { requestControllable, resolveControllable } from "../platform/controllable.js";
import {
  radioGroupDefaults,
  type RadioGroupContext,
  type RadioGroupEvent,
  type RadioGroupItemState,
  type RadioGroupProps,
} from "./radio-group.types.js";

/** A running radio group machine. */
export type RadioGroupService = Service<RadioGroupContext, RadioGroupProps, RadioGroupEvent>;

/**
 * The value of the checked item, `""` for none: the controlled `value` prop, else the
 * uncontrolled state.
 */
export function getRadioGroupValue(context: RadioGroupContext, props: RadioGroupProps): string {
  return resolveControllable(props.value, context.value);
}

/**
 * The slice of a snapshot the item `value` renders from. Pure, and cheap enough to run for every
 * item on every change: adapters subscribe each item to it (React `useSelector`) and compare
 * slices shallowly, so checking an item or moving focus re-renders only the items involved.
 *
 * @example
 * ```ts
 * const state = useSelector(service, (snapshot) => selectRadioGroupItemState(snapshot, value));
 * ```
 */
export function selectRadioGroupItemState(
  snapshot: Snapshot<RadioGroupContext, RadioGroupProps>,
  value: string,
): RadioGroupItemState {
  const { context, props } = snapshot;
  const groupValue = getRadioGroupValue(context, props);
  const required = Boolean(props.required);
  return {
    checked: groupValue !== "" && groupValue === value,
    focused: context.focusedValue === value,
    groupDisabled: Boolean(props.disabled),
    readOnly: Boolean(props.readOnly),
    required,
    invalid: Boolean(props.invalid),
    inputRequired: required && (props.name !== undefined || groupValue === ""),
    name: props.name,
    form: props.form,
  };
}

function requestValue(
  context: RadioGroupContext,
  props: RadioGroupProps,
  next: string,
): RadioGroupContext {
  const value = requestControllable({
    controlled: props.value,
    uncontrolled: context.value,
    next,
    onChange: props.onValueChange,
  });
  return value === context.value ? context : { ...context, value };
}

function setFocusedValue(
  context: RadioGroupContext,
  focusedValue: string | null,
): RadioGroupContext {
  return context.focusedValue === focusedValue ? context : { ...context, focusedValue };
}

/**
 * Creates the radio group machine. It holds the uncontrolled value, the value a form reset
 * restores, the item that has focus (the roving tab stop), and the last user check. Item order
 * is not state: it is read from the DOM when a key moves focus. It never touches the DOM:
 * `trackRadioGroup` mirrors the value onto the hidden inputs.
 *
 * @example
 * ```ts
 * const service = createRadioGroupMachine({ id: "plan", name: "plan", defaultValue: "free" });
 * service.send({ type: "CHECK", value: "pro" });
 * ```
 */
export function createRadioGroupMachine(props: RadioGroupProps): RadioGroupService {
  return createService<RadioGroupContext, RadioGroupProps, RadioGroupEvent>({
    props,
    context: (initial) => {
      const value = initial.defaultValue ?? radioGroupDefaults.defaultValue;
      return {
        value,
        initialValue: initial.value ?? value,
        focusedValue: null,
        lastCheck: null,
      };
    },
    on: (context, event, { props: currentProps }) => {
      switch (event.type) {
        case "CHECK": {
          if (currentProps.disabled || currentProps.readOnly || event.value === "") return context;
          // A radio cannot be unchecked, and checking the checked item changes nothing, so a
          // native radio reports no change for it either.
          if (getRadioGroupValue(context, currentProps) === event.value) return context;
          const next = requestValue(context, currentProps, event.value);
          return { ...next, lastCheck: { value: event.value } };
        }
        case "SET_VALUE":
          return requestValue(context, currentProps, event.value);
        case "RESET":
          return requestValue(context, currentProps, context.initialValue);
        case "FOCUS":
          return setFocusedValue(context, event.value);
        case "BLUR":
          return setFocusedValue(context, null);
        case "ITEM_RENDERED":
          if (event.rendered || context.focusedValue !== event.value) return context;
          return setFocusedValue(context, null);
        default: {
          const exhaustive: never = event;
          return exhaustive;
        }
      }
    },
  });
}
