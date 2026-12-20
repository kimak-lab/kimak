import {
  connectCombobox,
  getComboboxInputValue,
  getComboboxValue,
  isComboboxOpen,
  type ComboboxContext,
  type ComboboxProps as CoreComboboxProps,
  type ComboboxService,
  type Snapshot,
} from "@kimak/core";
import { normalizeProps } from "../normalize-props.js";
import { useSelector } from "../use-selector.svelte.js";
import { useComboboxContext, type SvelteComboboxApi } from "./context.js";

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
 * whose identity changes with every update of the root; the `items` array, which only the label
 * and the item renderer read; and the measurements, which only the positioner and the content
 * show. What is left is the open state, whether the list is mounted (`aria-controls`), and the
 * props, with `ids` spread so an inline object does not look like a change.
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

/** What the `use…Api` functions return. */
export interface SlicedApi {
  /** The service of the closest combobox, as the root provided it. */
  service: ComboboxService;
  /**
   * Returns the api of the closest combobox. Reactive on the slice the part asked for and on
   * nothing else, so a part that reads it derives again when that slice changes.
   */
  getApi: () => SvelteComboboxApi;
}

/**
 * Connects the closest combobox for a part that renders from `selector`. `connect()` gets the
 * plain service: `getSnapshot()` of it subscribes nothing, so the part follows the slice and
 * nothing else.
 */
function useApiFor(selector: (snapshot: ComboboxSnapshot) => Record<string, unknown>): SlicedApi {
  const { service } = useComboboxContext();
  const getSlice = useSelector(service, selector);
  const api = $derived.by(() => {
    getSlice();
    return connectCombobox(service, normalizeProps);
  });
  return { service, getApi: () => api };
}

/**
 * Connects the closest combobox for a part that shows the shell only: the trigger, the list, the
 * root's structural parts. It derives again when anything it is built from changes, but not when
 * the highlight moves, the text changes, or a value is chosen.
 *
 * Call it during component initialisation.
 */
export function useShellApi(): SlicedApi {
  return useApiFor(comboboxShell);
}

/** Connects the closest combobox for the control: the shell and the focus. */
export function useControlApi(): SlicedApi {
  return useApiFor(selectControl);
}

/** Connects the closest combobox for the positioner and the content: the shell and the measured placement. */
export function usePlacementApi(): SlicedApi {
  return useApiFor(selectPlacement);
}

/** Connects the closest combobox for the clear button: the shell and whether there is something to clear. */
export function useClearApi(): SlicedApi {
  return useApiFor(selectClear);
}

/** Connects the closest combobox for the empty part: the shell and whether the list holds no items. */
export function useEmptyApi(): SlicedApi {
  return useApiFor(selectEmpty);
}

/**
 * Connects the closest combobox for the input and its hidden inputs: the shell, the text, the
 * selected values, and the highlighted option.
 */
export function useInputApi(): SlicedApi {
  return useApiFor(selectInput);
}
