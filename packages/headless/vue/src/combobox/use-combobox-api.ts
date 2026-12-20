import {
  connectCombobox,
  getComboboxInputValue,
  getComboboxValue,
  isComboboxOpen,
  selectComboboxItemState,
  type ComboboxApi,
  type ComboboxContext,
  type ComboboxItemState,
  type ComboboxProps as CoreComboboxProps,
  type ComboboxService,
  type Snapshot,
} from "@kimak/core";
import type { ComputedRef } from "vue";
import { normalizeProps, type VuePropTypes } from "../normalize-props.js";
import { tracked } from "../use-machine.js";
import { useSelector } from "../use-selector.js";
import { useComboboxService } from "./context.js";

type ComboboxSnapshot = Snapshot<ComboboxContext, CoreComboboxProps>;

/** The props the shell leaves out: what the text, the value, and the options are, not what a part renders. */
const SHELL_PROPS_EXCLUDED = new Set([
  "value",
  "defaultValue",
  "inputValue",
  "defaultInputValue",
  "items",
]);

/**
 * Everything the structural parts (the control, the trigger, the list, …) render from. It
 * leaves out the highlight, which moves on every arrow key and pointer move and which only the
 * items and the input show; the text and the selection, which change on every keystroke and
 * every choice and which only the input, the clear button, and the items show; the callbacks,
 * whose identity changes with every sync of the root's props; the `items` array, which only the
 * label and the item renderer read; and the measurements, which only the positioner and the
 * content show. What is left is the open state, whether the list is mounted (`aria-controls`),
 * and the props, with `ids` spread so an inline object does not look like a change.
 */
export function comboboxShell(snapshot: ComboboxSnapshot): Record<string, unknown> {
  const { context, props } = snapshot;
  const shell: Record<string, unknown> = {
    open: isComboboxOpen(context, props),
    listRendered: context.rendered.list,
  };
  for (const [key, value] of Object.entries(props)) {
    if (typeof value === "function" || SHELL_PROPS_EXCLUDED.has(key)) continue;
    if (key === "ids") {
      for (const [part, id] of Object.entries((value ?? {}) as Record<string, string>)) {
        shell[`ids.${part}`] = id;
      }
    } else {
      shell[`props.${key}`] = value;
    }
  }
  return shell;
}

/** The shell and whether the input has focus, which the control shows as `data-focus`. */
function selectControl(snapshot: ComboboxSnapshot): Record<string, unknown> {
  return { ...comboboxShell(snapshot), focused: snapshot.context.focused };
}

/** The shell and the measured placement, which the positioner and the content show. */
function selectPlacement(snapshot: ComboboxSnapshot): Record<string, unknown> {
  return { ...comboboxShell(snapshot), position: snapshot.context.position };
}

/** The shell and whether there is something to clear. */
function selectClear(snapshot: ComboboxSnapshot): Record<string, unknown> {
  const { context, props } = snapshot;
  const clearable =
    getComboboxInputValue(context, props) !== "" || getComboboxValue(context, props).length > 0;
  return { ...comboboxShell(snapshot), clearable };
}

/** The shell and whether the list is mounted and holds no items. */
function selectEmpty(snapshot: ComboboxSnapshot): Record<string, unknown> {
  const { context } = snapshot;
  return { ...comboboxShell(snapshot), empty: context.rendered.list && context.itemCount === 0 };
}

/**
 * The shell and what the input shows: the text, the selected values (one hidden input each with
 * `multiple`), and the highlighted option, which `aria-activedescendant` names. The selected
 * values are joined so a controlled parent that passes a new array of the same values does not
 * look like a change.
 */
function selectInput(snapshot: ComboboxSnapshot): Record<string, unknown> {
  const { context, props } = snapshot;
  return {
    ...comboboxShell(snapshot),
    inputValue: getComboboxInputValue(context, props),
    values: getComboboxValue(context, props).join("\u0000"),
    activeValue: isComboboxOpen(context, props) ? context.highlightedValue : null,
  };
}

/**
 * Returns an api getter that depends on `selector` and connects the plain service, so the part
 * (and an effect or a presence that reads it) follows that slice and nothing else.
 */
function useApiFor(
  service: ComboboxService,
  selector: (snapshot: ComboboxSnapshot) => Record<string, unknown>,
): () => ComboboxApi<VuePropTypes> {
  const slice = useSelector(service, selector);
  return () => {
    void slice.value;
    return connectCombobox(service, normalizeProps);
  };
}

/**
 * Returns the api getter of a part that shows the shell only: the trigger, the list, a group. It
 * follows everything the part is built from, but not the highlight, the text, or a chosen value.
 *
 * @param service - The service of the combobox.
 */
export function useShellApi(service: ComboboxService): () => ComboboxApi<VuePropTypes> {
  return useApiFor(service, comboboxShell);
}

/** Returns the api getter of the control: the shell and the focus. */
export function useControlApi(service: ComboboxService): () => ComboboxApi<VuePropTypes> {
  return useApiFor(service, selectControl);
}

/** Returns the api getter of the positioner and the content: the shell and the measured placement. */
export function usePlacementApi(service: ComboboxService): () => ComboboxApi<VuePropTypes> {
  return useApiFor(service, selectPlacement);
}

/** Returns the api getter of the clear button: the shell and whether there is something to clear. */
export function useClearApi(service: ComboboxService): () => ComboboxApi<VuePropTypes> {
  return useApiFor(service, selectClear);
}

/** Returns the api getter of the empty part: the shell and whether the list holds no items. */
export function useEmptyApi(service: ComboboxService): () => ComboboxApi<VuePropTypes> {
  return useApiFor(service, selectEmpty);
}

/**
 * Returns the api getter of the input and its hidden inputs: the shell, the text, the selected
 * values, and the highlighted option.
 */
export function useInputApi(service: ComboboxService): () => ComboboxApi<VuePropTypes> {
  return useApiFor(service, selectInput);
}

/**
 * Returns the api getter of a part whose props never change with the combobox's state (a
 * separator, a label). It subscribes to nothing, so the part renders only with its parent.
 *
 * @param service - The service of the combobox.
 */
export function useStaticApi(service: ComboboxService): () => ComboboxApi<VuePropTypes> {
  return () => connectCombobox(service, normalizeProps);
}

const selectComboboxId = (snapshot: ComboboxSnapshot) => snapshot.props.id;

/**
 * Returns the api getter of the text of an item: it follows the combobox's `id`, which its own id
 * is built from, and nothing else.
 *
 * @param service - The service of the combobox.
 */
export function useItemTextApi(service: ComboboxService): () => ComboboxApi<VuePropTypes> {
  const id = useSelector(service, selectComboboxId);
  return () => {
    void id.value;
    return connectCombobox(service, normalizeProps);
  };
}

/**
 * Follows the slice of one item: whether it is selected and highlighted, and the combobox's `id`,
 * because the item's own id is built from it. Read `.value` in render; moving the highlight
 * changes the slice of the item that loses it and of the one that gains it, and of no other.
 *
 * @param service - The service of the combobox the item belongs to.
 * @param getValue - Reads the value of the item.
 */
export function useItemState(
  service: ComboboxService,
  getValue: () => string,
): ComputedRef<ComboboxItemState & { id: string | undefined }> {
  return useSelector(service, (snapshot) => ({
    ...selectComboboxItemState(snapshot, getValue()),
    id: snapshot.props.id,
  }));
}

/**
 * Returns the api getter of an item. The getter depends on the item's own slice and connects the
 * plain service, so moving the highlight or choosing another value re-renders the items that gain
 * or lose it, and no other.
 *
 * @param service - The service of the combobox the item belongs to.
 * @param getValue - Reads the value of the item.
 */
export function useItemApi(
  service: ComboboxService,
  getValue: () => string,
): () => ComboboxApi<VuePropTypes> {
  const state = useItemState(service, getValue);
  return () => {
    void state.value;
    return connectCombobox(service, normalizeProps);
  };
}

/**
 * Returns the api getter of the nearest combobox (`open`, `value`, `inputValue`, `filtering`,
 * `empty`, `clearable`, `highlightedValue`, `disabled`, `readOnly`, `required`, `invalid`,
 * `side`, `align`, `getValueLabel`, `setOpen`, `setValue`, `setInputValue`, and the part prop
 * getters). Returns a getter, so a read in a render function or `computed` stays reactive and
 * re-runs on every change, highlight moves and keystrokes included. Parts do not use it: they
 * subscribe to what they render.
 *
 * @example
 * ```ts
 * const getCombobox = useCombobox();
 * return () => h("p", getCombobox().value.map(getCombobox().getValueLabel).join(", "));
 * ```
 */
export function useCombobox(): () => ComboboxApi<VuePropTypes> {
  const service = useComboboxService();
  return () => connectCombobox(tracked(service), normalizeProps);
}

/**
 * The host attributes of an item without the consumer's `onClick` while the item is disabled. A
 * disabled item is a `div`, which the browser does not keep from firing `click`, and core's
 * handler cannot stop the consumer's listener that runs after it, so the adapter drops it: a
 * click on a disabled item does nothing.
 */
export function withoutClickWhileDisabled(
  attrs: Record<string, unknown>,
  disabled: boolean | undefined,
): Record<string, unknown> {
  if (!disabled) return attrs;
  const rest = { ...attrs };
  delete rest.onClick;
  return rest;
}
