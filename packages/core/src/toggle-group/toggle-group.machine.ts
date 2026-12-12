import { createService, type Service, type Snapshot } from "../machine.js";
import { requestControllable, resolveControllable } from "../platform/controllable.js";
import { shallowEqual } from "../shallow-equal.js";
import {
  toggleGroupDefaults,
  type ToggleGroupContext,
  type ToggleGroupEvent,
  type ToggleGroupItemState,
  type ToggleGroupProps,
} from "./toggle-group.types.js";

/** A running toggle group machine. */
export type ToggleGroupService = Service<ToggleGroupContext, ToggleGroupProps, ToggleGroupEvent>;

const EMPTY_VALUE: string[] = [];

/** The values of the pressed items: the controlled `value` prop, else the uncontrolled state. */
export function getToggleGroupValue(
  context: ToggleGroupContext,
  props: ToggleGroupProps,
): string[] {
  return resolveControllable(props.value, context.value);
}

/**
 * The value after the user presses the item `itemValue`.
 *
 * - With `multiple`: adds the item at the end, or removes it when it is pressed.
 * - Without: replaces the value with the item, or empties it when the item is pressed, so the
 *   pressed item turns off (as in Radix, Base UI, and Zag).
 *
 * @example
 * ```ts
 * getToggleGroupNextValue(["left"], "center", false); // ["center"]
 * getToggleGroupNextValue(["bold"], "italic", true); // ["bold", "italic"]
 * ```
 */
export function getToggleGroupNextValue(
  value: readonly string[],
  itemValue: string,
  multiple: boolean,
): string[] {
  const pressed = value.includes(itemValue);
  if (multiple) {
    return pressed ? value.filter((entry) => entry !== itemValue) : [...value, itemValue];
  }
  return pressed ? [] : [itemValue];
}

/**
 * The slice of a snapshot the item `value` renders from. Pure, and cheap enough to run for every
 * item on every change: adapters subscribe each item to it (React `useSelector`) and compare
 * slices shallowly, so pressing one item or moving focus re-renders only the items involved.
 *
 * @example
 * ```ts
 * const state = useSelector(service, (snapshot) => selectToggleGroupItemState(snapshot, value));
 * ```
 */
export function selectToggleGroupItemState(
  snapshot: Snapshot<ToggleGroupContext, ToggleGroupProps>,
  value: string,
): ToggleGroupItemState {
  const { context, props } = snapshot;
  return {
    pressed: getToggleGroupValue(context, props).includes(value),
    focused: context.focusedValue === value,
    groupDisabled: Boolean(props.disabled),
    orientation: props.orientation ?? toggleGroupDefaults.orientation,
  };
}

function requestValue(
  context: ToggleGroupContext,
  props: ToggleGroupProps,
  next: string[],
): ToggleGroupContext {
  const value = requestControllable({
    controlled: props.value,
    uncontrolled: context.value,
    next,
    onChange: props.onValueChange,
    isEqual: shallowEqual,
  });
  return value === context.value ? context : { ...context, value };
}

function setFocusedValue(
  context: ToggleGroupContext,
  focusedValue: string | null,
): ToggleGroupContext {
  return context.focusedValue === focusedValue ? context : { ...context, focusedValue };
}

/**
 * Creates the toggle group machine. It holds the uncontrolled value and the item that has focus
 * (the roving tab stop). Item order is not state: it is read from the DOM when a key moves focus.
 *
 * @example
 * ```ts
 * const service = createToggleGroupMachine({ id: "align", defaultValue: ["left"] });
 * service.send({ type: "TOGGLE", value: "center" });
 * ```
 */
export function createToggleGroupMachine(props: ToggleGroupProps): ToggleGroupService {
  return createService<ToggleGroupContext, ToggleGroupProps, ToggleGroupEvent>({
    props,
    context: (initial) => ({
      value: initial.defaultValue ?? EMPTY_VALUE,
      focusedValue: null,
    }),
    on: (context, event, { props: currentProps }) => {
      switch (event.type) {
        case "TOGGLE": {
          if (currentProps.disabled) return context;
          const next = getToggleGroupNextValue(
            getToggleGroupValue(context, currentProps),
            event.value,
            currentProps.multiple ?? toggleGroupDefaults.multiple,
          );
          return requestValue(context, currentProps, next);
        }
        case "SET_VALUE":
          return requestValue(context, currentProps, event.value);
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
