import { createService, type Service, type Snapshot } from "../machine.js";
import { requestControllable, resolveControllable } from "../platform/controllable.js";
import { samePosition } from "../platform/position.js";
import {
  selectDefaults,
  type SelectContext,
  type SelectEvent,
  type SelectItemState,
  type SelectProps,
} from "./select.types.js";

/** A running select machine. */
export type SelectService = Service<SelectContext, SelectProps, SelectEvent>;

const EMPTY_LABELS: ReadonlySet<string> = new Set();
const EMPTY_TEXTS: ReadonlyMap<string, string> = new Map();

/** Whether the list is open: the controlled `open` prop when set, else the machine state. */
export function isSelectOpen(context: SelectContext, props: SelectProps): boolean {
  return resolveControllable(props.open, context.open);
}

/** The value of the selected option, `""` for none: the controlled `value` prop, else the state. */
export function getSelectValue(context: SelectContext, props: SelectProps): string {
  return resolveControllable(props.value, context.value);
}

/**
 * The slice of a snapshot the item with this value renders from. Pure, and cheap enough to run
 * for every item on every change: adapters subscribe each item to it (React `useSelector`) and
 * compare slices shallowly, so moving the highlight or choosing an item re-renders only the
 * items involved.
 *
 * @example
 * ```ts
 * const state = useSelector(service, (snapshot) => selectSelectItemState(snapshot, value));
 * ```
 */
export function selectSelectItemState(
  snapshot: Snapshot<SelectContext, SelectProps>,
  value: string,
): SelectItemState {
  const { context, props } = snapshot;
  const selected = getSelectValue(context, props);
  return {
    selected: selected !== "" && selected === value,
    highlighted: context.highlightedValue === value && isSelectOpen(context, props),
  };
}

function requestValue(context: SelectContext, props: SelectProps, next: string): SelectContext {
  const value = requestControllable({
    controlled: props.value,
    uncontrolled: context.value,
    next,
    onChange: props.onValueChange,
  });
  return value === context.value ? context : { ...context, value };
}

function requestOpen(
  context: SelectContext,
  props: SelectProps,
  entry: SelectContext["entry"],
): SelectContext {
  if (props.disabled || isSelectOpen(context, props)) return context;
  const open = requestControllable({
    controlled: props.open,
    uncontrolled: context.open,
    next: true,
    onChange: props.onOpenChange,
  });
  // A fresh opening starts without a highlight, whatever the last one left behind.
  return { ...context, open, entry, highlightedValue: null };
}

function requestClose(context: SelectContext, props: SelectProps): SelectContext {
  const open = requestControllable({
    controlled: props.open,
    uncontrolled: context.open,
    next: false,
    onChange: props.onOpenChange,
  });
  // A controlled parent that keeps the list open keeps its highlight as well.
  if (resolveControllable(props.open, open)) {
    return open === context.open ? context : { ...context, open };
  }
  const settled = !context.open && context.entry === "content" && context.highlightedValue === null;
  if (settled) return context;
  return { ...context, open, entry: "content", highlightedValue: null };
}

/** The texts with `entries` merged in: the same map when nothing changed. */
function withItemTexts(
  texts: ReadonlyMap<string, string>,
  entries: ReadonlyArray<readonly [string, string]>,
): ReadonlyMap<string, string> {
  let next: Map<string, string> | undefined;
  for (const [value, text] of entries) {
    if ((next ?? texts).get(value) === text) continue;
    next ??= new Map(texts);
    next.set(value, text);
  }
  return next ?? texts;
}

function requestSelect(
  context: SelectContext,
  props: SelectProps,
  event: Extract<SelectEvent, { type: "SELECT" }>,
): SelectContext {
  if (props.disabled) return context;
  // A read-only select can be opened and read: choosing only closes the list.
  if (props.readOnly || getSelectValue(context, props) === event.value) {
    return requestClose(context, props);
  }
  const changed = requestValue(context, props, event.value);
  // The text is kept only when the parent accepted the value; otherwise it is not what the
  // trigger shows, and the next look at the DOM brings the right one back.
  const accepted = getSelectValue(changed, props) === event.value;
  const next: SelectContext = {
    ...changed,
    lastChange: { value: event.value },
    itemTexts:
      accepted && event.label !== undefined
        ? withItemTexts(changed.itemTexts, [[event.value, event.label]])
        : changed.itemTexts,
  };
  return requestClose(next, props);
}

/**
 * Creates the select machine. It holds the uncontrolled value, the value a form reset restores,
 * the open state, the highlighted item (by value), the text of the items as last seen in
 * the DOM, the measured position, which optional parts are in the DOM, and the last user choice.
 * Item order is not state: handlers read it from the DOM. Timers and typeahead belong to the
 * service's controller, which `connect()` creates on first use. It never touches the DOM:
 * `trackSelect` positions and focuses the list, and `trackSelectInput` mirrors the value onto the
 * hidden input.
 *
 * @example
 * ```ts
 * const service = createSelectMachine({ id: "fruit", name: "fruit", defaultValue: "apple" });
 * service.send({ type: "SELECT", value: "pear" });
 * ```
 */
export function createSelectMachine(props: SelectProps): SelectService {
  return createService<SelectContext, SelectProps, SelectEvent>({
    props,
    context: (initial) => {
      const value = initial.defaultValue ?? selectDefaults.defaultValue;
      return {
        value,
        initialValue: initial.value ?? value,
        open: initial.defaultOpen ?? false,
        entry: "content",
        highlightedValue: null,
        position: null,
        rendered: { trigger: false, content: false },
        labels: EMPTY_LABELS,
        itemTexts: EMPTY_TEXTS,
        lastChange: null,
      };
    },
    on: (context, event, { props: currentProps }) => {
      switch (event.type) {
        case "OPEN":
          return requestOpen(context, currentProps, event.entry ?? "content");
        case "CLOSE":
          return requestClose(context, currentProps);
        case "TOGGLE":
          return isSelectOpen(context, currentProps)
            ? requestClose(context, currentProps)
            : requestOpen(context, currentProps, event.entry ?? "content");
        case "SELECT":
          return requestSelect(context, currentProps, event);
        case "SET_VALUE":
          return requestValue(context, currentProps, event.value);
        case "RESET":
          return requestValue(context, currentProps, context.initialValue);
        case "HIGHLIGHT":
          return context.highlightedValue === event.value
            ? context
            : { ...context, highlightedValue: event.value };
        case "POSITION":
          if (samePosition(context.position, event.position)) return context;
          return { ...context, position: event.position };
        case "PART_RENDERED": {
          if (context.rendered[event.part] === event.rendered) return context;
          return { ...context, rendered: { ...context.rendered, [event.part]: event.rendered } };
        }
        case "ITEM_RENDERED":
          if (event.rendered || context.highlightedValue !== event.value) return context;
          return { ...context, highlightedValue: null };
        case "ITEM_TEXTS": {
          const itemTexts = withItemTexts(context.itemTexts, event.entries);
          return itemTexts === context.itemTexts ? context : { ...context, itemTexts };
        }
        case "LABEL_RENDERED": {
          if (context.labels.has(event.id) === event.rendered) return context;
          const labels = new Set(context.labels);
          if (event.rendered) labels.add(event.id);
          else labels.delete(event.id);
          return { ...context, labels };
        }
        default: {
          const exhaustive: never = event;
          return exhaustive;
        }
      }
    },
  });
}
