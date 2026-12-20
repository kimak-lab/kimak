import { createService, type Service, type Snapshot } from "../machine.js";
import { requestControllable, resolveControllable } from "../platform/controllable.js";
import { samePosition } from "../platform/position.js";
import { shallowEqual } from "../shallow-equal.js";
import { getComboboxSettledText, getComboboxValueLabel } from "./combobox.labels.js";
import {
  comboboxDefaults,
  type ComboboxContext,
  type ComboboxEntry,
  type ComboboxEvent,
  type ComboboxItemState,
  type ComboboxProps,
} from "./combobox.types.js";

/** A running combobox machine. */
export type ComboboxService = Service<ComboboxContext, ComboboxProps, ComboboxEvent>;

const EMPTY_LABELS: ReadonlySet<string> = new Set();
const EMPTY_TEXTS: ReadonlyMap<string, string> = new Map();

/** Whether the list is open: the controlled `open` prop when set, else the machine state. */
export function isComboboxOpen(context: ComboboxContext, props: ComboboxProps): boolean {
  return resolveControllable(props.open, context.open);
}

/** The values of the selected options: the controlled `value` prop, else the machine state. */
export function getComboboxValue(context: ComboboxContext, props: ComboboxProps): string[] {
  return resolveControllable(props.value, context.value);
}

/** The text of the input: the controlled `inputValue` prop, else the machine state. */
export function getComboboxInputValue(context: ComboboxContext, props: ComboboxProps): string {
  return resolveControllable(props.inputValue, context.inputValue);
}

/** Whether choosing an item closes the list: `closeOnSelect`, else `true` without `multiple`. */
export function shouldCloseOnSelect(props: ComboboxProps): boolean {
  return props.closeOnSelect ?? !props.multiple;
}

/**
 * The slice of a snapshot the item with this value renders from. Pure, and cheap enough to run
 * for every item on every change: adapters subscribe each item to it (React `useSelector`) and
 * compare slices shallowly, so moving the highlight or choosing an item re-renders only the
 * items involved.
 *
 * @example
 * ```ts
 * const state = useSelector(service, (snapshot) => selectComboboxItemState(snapshot, value));
 * ```
 */
export function selectComboboxItemState(
  snapshot: Snapshot<ComboboxContext, ComboboxProps>,
  value: string,
): ComboboxItemState {
  const { context, props } = snapshot;
  return {
    selected: value !== "" && getComboboxValue(context, props).includes(value),
    highlighted: context.highlightedValue === value && isComboboxOpen(context, props),
  };
}

/** The context with `changes` applied: the same object when none of them changes anything. */
function patch(context: ComboboxContext, changes: Partial<ComboboxContext>): ComboboxContext {
  for (const key of Object.keys(changes) as Array<keyof ComboboxContext>) {
    if (!Object.is(context[key], changes[key])) return { ...context, ...changes };
  }
  return context;
}

function requestValue(
  context: ComboboxContext,
  props: ComboboxProps,
  next: string[],
): ComboboxContext {
  const value = requestControllable({
    controlled: props.value,
    uncontrolled: context.value,
    next,
    onChange: props.onValueChange,
    isEqual: shallowEqual,
  });
  return patch(context, { value });
}

function requestText(
  context: ComboboxContext,
  props: ComboboxProps,
  next: string,
): ComboboxContext {
  const inputValue = requestControllable({
    controlled: props.inputValue,
    uncontrolled: context.inputValue,
    next,
    onChange: props.onInputValueChange,
  });
  return patch(context, { inputValue });
}

/** Asks for the list to open. Nothing else changes. */
function requestOpenState(context: ComboboxContext, props: ComboboxProps): ComboboxContext {
  const open = requestControllable({
    controlled: props.open,
    uncontrolled: context.open,
    next: true,
    onChange: props.onOpenChange,
  });
  return patch(context, { open });
}

function requestOpen(
  context: ComboboxContext,
  props: ComboboxProps,
  entry: ComboboxEntry,
): ComboboxContext {
  if (props.disabled || props.readOnly || isComboboxOpen(context, props)) return context;
  // A fresh opening starts without a highlight, whatever the last one left behind, and shows
  // every option: the consumer filters only after the user typed.
  return patch(requestOpenState(context, props), {
    entry,
    highlightedValue: null,
    highlightSource: null,
    filtering: false,
  });
}

/** Asks for the list to close and forgets what only an open list needs. The text is not touched. */
function closeList(context: ComboboxContext, props: ComboboxProps): ComboboxContext {
  const open = requestControllable({
    controlled: props.open,
    uncontrolled: context.open,
    next: false,
    onChange: props.onOpenChange,
  });
  // A controlled parent that keeps the list open keeps its highlight as well.
  if (resolveControllable(props.open, open)) return patch(context, { open });
  return patch(context, {
    open,
    entry: null,
    highlightedValue: null,
    highlightSource: null,
    filtering: false,
  });
}

/**
 * Settles the text after a list closed without a choice. Free text is not a value: without
 * `multiple` the input shows the label of the selection again, or nothing; with `multiple` it
 * empties, because it only holds the search text. When focus is `leaving` and the user emptied
 * the input, a single selection is cleared instead.
 */
function settle(context: ComboboxContext, props: ComboboxProps, leaving: boolean): ComboboxContext {
  const settled = getComboboxSettledText(context, props);
  const emptied = getComboboxInputValue(context, props) === "";
  if (!props.multiple && leaving && emptied && settled !== "") {
    const cleared = requestValue(context, props, []);
    // The text is already empty, and stays so: the parent that accepts the change takes the
    // selection away, and one that does not gets its label back at the next close.
    return patch(cleared, { lastChange: { value: [] } });
  }
  return requestText(context, props, settled);
}

function requestClose(
  context: ComboboxContext,
  props: ComboboxProps,
  leaving: boolean,
): ComboboxContext {
  // The text settles whether or not the parent accepts the close: a controlled parent answers
  // after this event, and by then nothing would tell the machine to settle.
  return settle(closeList(context, props), props, leaving);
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
  context: ComboboxContext,
  props: ComboboxProps,
  event: Extract<ComboboxEvent, { type: "SELECT" }>,
): ComboboxContext {
  if (props.disabled || props.readOnly) return context;
  const current = getComboboxValue(context, props);
  const alreadySelected = current.includes(event.value);
  // Without `multiple` a chosen item that is already selected changes nothing but the text.
  const unchanged = !props.multiple && alreadySelected;
  const next = props.multiple
    ? alreadySelected
      ? current.filter((entry) => entry !== event.value)
      : [...current, event.value]
    : [event.value];
  let result = unchanged ? context : requestValue(context, props, next);
  result = patch(result, {
    itemTexts:
      event.label !== undefined
        ? withItemTexts(result.itemTexts, [[event.value, event.label]])
        : result.itemTexts,
    ...(unchanged ? {} : { lastChange: { value: next } }),
  });
  // The text follows the choice at once, as the parent that accepts it will show; a parent that
  // keeps the old value gets its label back when the list next closes or the input loses focus.
  result = requestText(
    result,
    props,
    props.multiple ? "" : (event.label ?? getComboboxValueLabel(result, props, event.value)),
  );
  result = patch(result, { entry: null, filtering: false });
  return shouldCloseOnSelect(props) ? closeList(result, props) : result;
}

function requestHighlight(
  context: ComboboxContext,
  event: Extract<ComboboxEvent, { type: "HIGHLIGHT" }>,
): ComboboxContext {
  // The user moving the highlight ends what was pending. An applied entry ends too, except
  // `auto`, which follows the item set until the user takes over.
  const entry = event.source === "entry" && context.entry === "auto" ? context.entry : null;
  return patch(context, {
    highlightedValue: event.value,
    highlightSource: event.value === null ? null : event.source,
    entry,
  });
}

/**
 * Makes the text follow a label that was learned after the text was set. A single combobox shows
 * the label of its selection, or the value itself while no label is known; when the item texts
 * arrive (the list rendered, or a list that stays in the DOM) the text becomes the label. Only
 * text that still shows what the old label said is replaced: text the user is typing
 * (`filtering`), a `defaultInputValue` of the consumer, and text a parent controls to something
 * else are theirs. The replacement is a request like any other, so a parent that controls the
 * text and writes every request back (a Svelte bindable) follows too.
 */
function followLearnedLabel(
  before: ComboboxContext,
  after: ComboboxContext,
  props: ComboboxProps,
): ComboboxContext {
  if (after === before || props.multiple || after.filtering) return after;
  const previous = getComboboxSettledText(before, props);
  const settled = getComboboxSettledText(after, props);
  if (settled === previous || getComboboxInputValue(after, props) !== previous) return after;
  return requestText(after, props, settled);
}

/**
 * Creates the combobox machine. It holds the uncontrolled values and text, the ones a form reset
 * restores, the open state, the highlighted item (by value), whether the list is being filtered,
 * the text of the items as last seen in the DOM, the measured position, which optional parts are
 * in the DOM, and the last user change of the selection. Item order is not state: handlers read
 * it from the DOM. It never touches the DOM: `trackCombobox` positions the list and keeps the
 * highlight in view, and `trackComboboxInput` mirrors the value onto the hidden input.
 *
 * @example
 * ```ts
 * const service = createComboboxMachine({ id: "fruit", name: "fruit", defaultValue: ["apple"] });
 * service.send({ type: "SELECT", value: "pear" });
 * ```
 */
export function createComboboxMachine(props: ComboboxProps): ComboboxService {
  return createService<ComboboxContext, ComboboxProps, ComboboxEvent>({
    props,
    context: (initial) => {
      const value = initial.defaultValue ?? comboboxDefaults.defaultValue;
      const initialValue = initial.value ?? value;
      const seed: ComboboxContext = {
        value: [...value],
        initialValue: [...initialValue],
        inputValue: "",
        initialInputValue: "",
        open: initial.defaultOpen ?? false,
        entry: null,
        highlightedValue: null,
        highlightSource: null,
        filtering: false,
        focused: false,
        edits: 0,
        position: null,
        rendered: { list: false, empty: false },
        itemCount: null,
        labels: EMPTY_LABELS,
        itemTexts: EMPTY_TEXTS,
        lastChange: null,
      };
      // Without a text of its own, a single combobox starts with the label of its selection.
      const text =
        initial.defaultInputValue ??
        getComboboxSettledText(
          { ...seed, value: [...initialValue] },
          { ...initial, value: undefined },
        );
      return {
        ...seed,
        inputValue: text,
        initialInputValue: initial.inputValue ?? text,
      };
    },
    on: (context, event, { props: currentProps }) => {
      switch (event.type) {
        case "OPEN":
          return requestOpen(context, currentProps, event.entry ?? "selected");
        case "CLOSE":
          return requestClose(context, currentProps, event.leaving ?? false);
        case "TOGGLE":
          return isComboboxOpen(context, currentProps)
            ? requestClose(context, currentProps, false)
            : requestOpen(context, currentProps, event.entry ?? "selected");
        case "INPUT": {
          if (currentProps.disabled || currentProps.readOnly) return context;
          const edited = requestOpenState(
            requestText(context, currentProps, event.value),
            currentProps,
          );
          return patch(edited, {
            filtering: true,
            // The consumer renders the items for the new text after the text arrives, so the
            // first one can only be highlighted once the list has changed.
            entry: (currentProps.autoHighlight ?? comboboxDefaults.autoHighlight) ? "auto" : null,
            highlightedValue: null,
            highlightSource: null,
            edits: context.edits + 1,
          });
        }
        case "SET_INPUT_VALUE":
          return requestText(context, currentProps, event.value);
        case "SELECT":
          return requestSelect(context, currentProps, event);
        case "REMOVE_LAST": {
          if (currentProps.disabled || currentProps.readOnly) return context;
          const current = getComboboxValue(context, currentProps);
          if (current.length === 0) return context;
          const next = current.slice(0, -1);
          return patch(requestValue(context, currentProps, next), { lastChange: { value: next } });
        }
        case "CLEAR": {
          if (currentProps.disabled || currentProps.readOnly) return context;
          let next = requestText(context, currentProps, "");
          if (event.value && getComboboxValue(next, currentProps).length > 0) {
            next = patch(requestValue(next, currentProps, []), { lastChange: { value: [] } });
          }
          return patch(next, {
            filtering: false,
            entry: null,
            highlightedValue: null,
            highlightSource: null,
          });
        }
        case "SET_VALUE":
          return requestValue(context, currentProps, event.value);
        case "SYNC_INPUT":
          // Text the user is typing is theirs; only a settled input follows the selection.
          if (currentProps.multiple || context.filtering) return context;
          return requestText(context, currentProps, getComboboxSettledText(context, currentProps));
        case "RESET": {
          const reset = requestValue(context, currentProps, context.initialValue);
          // A controlled parent may keep another value than the one the reset asked for. The
          // text then shows the label of the value the combobox ends up with, so the two agree;
          // a parent that accepts the reset changes the value later, and the text follows it.
          // The text is a request like any other, so a parent that controls it decides, and one
          // that writes every request back (a Svelte bindable) gets the right text too.
          const keeps =
            !currentProps.multiple &&
            currentProps.value !== undefined &&
            currentProps.defaultInputValue === undefined &&
            !shallowEqual(getComboboxValue(reset, currentProps), context.initialValue);
          const next = requestText(
            reset,
            currentProps,
            keeps ? getComboboxSettledText(reset, currentProps) : context.initialInputValue,
          );
          return patch(next, { filtering: false, highlightedValue: null, highlightSource: null });
        }
        case "FOCUS": {
          const focused = patch(context, { focused: true });
          return currentProps.openOnFocus
            ? requestOpen(focused, currentProps, "selected")
            : focused;
        }
        case "BLUR":
          return patch(requestClose(context, currentProps, true), { focused: false });
        case "HIGHLIGHT":
          return requestHighlight(context, event);
        case "POSITION":
          if (samePosition(context.position, event.position)) return context;
          return { ...context, position: event.position };
        case "PART_RENDERED": {
          if (context.rendered[event.part] === event.rendered) return context;
          return {
            ...context,
            rendered: { ...context.rendered, [event.part]: event.rendered },
            // A list that is gone holds no items to count.
            itemCount: event.part === "list" && !event.rendered ? null : context.itemCount,
          };
        }
        case "ITEM_RENDERED":
          if (event.rendered || context.highlightedValue !== event.value) return context;
          return patch(context, { highlightedValue: null, highlightSource: null });
        case "ITEMS":
          return followLearnedLabel(
            context,
            patch(context, {
              itemCount: event.count ?? context.itemCount,
              itemTexts: withItemTexts(context.itemTexts, event.entries),
            }),
            currentProps,
          );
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
