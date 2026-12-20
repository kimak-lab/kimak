import { createService, type Service, type Snapshot } from "../machine.js";
import { requestControllable, resolveControllable } from "../platform/controllable.js";
import { shallowEqual } from "../shallow-equal.js";
import {
  accordionDefaults,
  type AccordionContext,
  type AccordionEvent,
  type AccordionItemState,
  type AccordionProps,
} from "./accordion.types.js";

/** A running accordion machine. */
export type AccordionService = Service<AccordionContext, AccordionProps, AccordionEvent>;

const EMPTY_VALUE: string[] = [];
const EMPTY_SET: ReadonlySet<string> = new Set();

/** The values of the open items: the controlled `value` prop, else the uncontrolled state. */
export function getAccordionValue(context: AccordionContext, props: AccordionProps): string[] {
  return resolveControllable(props.value, context.value);
}

/**
 * The value after the user toggles the item `itemValue`.
 *
 * - With `multiple`: adds the item at the end, or removes it when it is open.
 * - Without: replaces the value with the item, which closes the others, or empties it when the
 *   item is open, so the accordion can always be fully collapsed.
 *
 * @example
 * ```ts
 * getAccordionNextValue(["a"], "b", false); // ["b"]
 * getAccordionNextValue(["a"], "a", false); // []
 * getAccordionNextValue(["a"], "b", true); // ["a", "b"]
 * ```
 */
export function getAccordionNextValue(
  value: readonly string[],
  itemValue: string,
  multiple: boolean,
): string[] {
  const open = value.includes(itemValue);
  if (multiple) {
    return open ? value.filter((entry) => entry !== itemValue) : [...value, itemValue];
  }
  return open ? [] : [itemValue];
}

/**
 * The slice of a snapshot every part of the item `value` renders from. Pure, and cheap enough to
 * run for every part on every change: adapters subscribe each part to it (React `useSelector`)
 * and compare slices shallowly, so toggling one item re-renders only the parts of the items
 * whose state changed. An empty value is never open.
 *
 * @example
 * ```ts
 * const state = useSelector(service, (snapshot) => selectAccordionItemState(snapshot, value));
 * ```
 */
export function selectAccordionItemState(
  snapshot: Snapshot<AccordionContext, AccordionProps>,
  value: string,
): AccordionItemState {
  const { context, props } = snapshot;
  return {
    open: value !== "" && getAccordionValue(context, props).includes(value),
    accordionDisabled: Boolean(props.disabled ?? accordionDefaults.disabled),
    orientation: props.orientation ?? accordionDefaults.orientation,
    triggerRendered: context.triggers.has(value),
    contentRendered: context.contents.has(value),
  };
}

function requestValue(
  context: AccordionContext,
  props: AccordionProps,
  next: string[],
): AccordionContext {
  const value = requestControllable({
    controlled: props.value,
    uncontrolled: context.value,
    next,
    onChange: props.onValueChange,
    isEqual: shallowEqual,
  });
  return value === context.value ? context : { ...context, value };
}

/** The set with `value` added or removed, or the same set when nothing changes. */
function withMember(
  set: ReadonlySet<string>,
  value: string,
  present: boolean,
): ReadonlySet<string> {
  if (set.has(value) === present) return set;
  const next = new Set(set);
  if (present) next.add(value);
  else next.delete(value);
  return next;
}

/**
 * Creates the accordion machine. It holds the uncontrolled value and which triggers and contents
 * are in the DOM, so each can reference the other only while it exists. Trigger order is not
 * state: it is read from the DOM when a key moves focus. There is no focus state, because every
 * trigger is a tab stop.
 *
 * @example
 * ```ts
 * const service = createAccordionMachine({ id: "faq", defaultValue: ["shipping"] });
 * service.send({ type: "TOGGLE", value: "returns" });
 * ```
 */
export function createAccordionMachine(props: AccordionProps): AccordionService {
  return createService<AccordionContext, AccordionProps, AccordionEvent>({
    props,
    context: (initial) => ({
      value: initial.defaultValue ?? EMPTY_VALUE,
      triggers: EMPTY_SET,
      contents: EMPTY_SET,
    }),
    on: (context, event, { props: currentProps }) => {
      switch (event.type) {
        case "TOGGLE": {
          // An empty value is never open, so there is nothing to toggle.
          if (currentProps.disabled || event.value === "") return context;
          const next = getAccordionNextValue(
            getAccordionValue(context, currentProps),
            event.value,
            currentProps.multiple ?? accordionDefaults.multiple,
          );
          return requestValue(context, currentProps, next);
        }
        case "SET_VALUE":
          return requestValue(context, currentProps, event.value);
        case "TRIGGER_RENDERED": {
          const triggers = withMember(context.triggers, event.value, event.rendered);
          return triggers === context.triggers ? context : { ...context, triggers };
        }
        case "CONTENT_RENDERED": {
          const contents = withMember(context.contents, event.value, event.rendered);
          return contents === context.contents ? context : { ...context, contents };
        }
        default: {
          const exhaustive: never = event;
          return exhaustive;
        }
      }
    },
  });
}
