import {
  connectSelect,
  getSelectIds,
  getSelectValue,
  getSelectValueLabel,
  selectSelectItemState,
  type SelectApi,
  type SelectContext as SelectMachineContext,
  type SelectItemState,
  type SelectProps as CoreSelectProps,
  type SelectService,
  type Snapshot,
} from "@kimak/core";
import type { ComputedRef } from "vue";
import { normalizeProps, type VuePropTypes } from "../normalize-props.js";
import { tracked } from "../use-machine.js";
import { useSelector } from "../use-selector.js";
import { useSelectService } from "./context.js";

type SelectSnapshot = Snapshot<SelectMachineContext, CoreSelectProps>;

/**
 * What the select keeps out of the shell on top of the highlight: state that only an effect, the
 * label, or a group reads. The structural parts do not render from it, so a change of it must not
 * re-render them.
 */
const SHELL_CONTEXT_EXCLUDED = new Set([
  "highlightedValue",
  "value",
  "entry",
  "lastChange",
  "itemTexts",
  "labels",
]);

/** The props the shell leaves out: `value` becomes `placeholder`, and `items` only matters to the label. */
const SHELL_PROPS_EXCLUDED = new Set(["value", "items"]);

/**
 * Everything the structural parts (the trigger, the positioner, the content) render from. It
 * leaves out the highlight, which moves on every arrow key and pointer move and which only items
 * show; the callbacks, whose identity changes with every sync of the root's props; the `items`
 * array, which only the label reads; and the selected value, of which the parts need one fact:
 * whether there is one (`data-placeholder`).
 */
export function selectShell(snapshot: SelectSnapshot): Record<string, unknown> {
  const { context, props } = snapshot;
  const shell: Record<string, unknown> = { placeholder: getSelectValue(context, props) === "" };
  for (const [key, value] of Object.entries(props)) {
    if (typeof value !== "function" && !SHELL_PROPS_EXCLUDED.has(key))
      shell[`props.${key}`] = value;
  }
  for (const [key, value] of Object.entries(context)) {
    if (!SHELL_CONTEXT_EXCLUDED.has(key)) shell[`context.${key}`] = value;
  }
  return shell;
}

/**
 * Returns the api getter of a structural part: the trigger, the positioner, or the content. The
 * getter depends on everything the part is built from but not on the highlight, and it connects
 * the plain service, so the part (and an effect or a presence that reads it) does not follow the
 * highlight or the chosen value.
 *
 * @param service - The service of the select.
 */
export function useShellApi(service: SelectService): () => SelectApi<VuePropTypes> {
  const shell = useSelector(service, selectShell);
  return () => {
    void shell.value;
    return connectSelect(service, normalizeProps);
  };
}

/**
 * Returns the api getter of a part whose props never change with the select's state (a
 * separator, a label, an item text). It subscribes to nothing, so the part renders only with its
 * parent.
 *
 * @param service - The service of the select.
 */
export function useStaticApi(service: SelectService): () => SelectApi<VuePropTypes> {
  return () => connectSelect(service, normalizeProps);
}

function selectValueSlice({ context, props }: SelectSnapshot) {
  return {
    label: getSelectValueLabel(context, props),
    id: getSelectIds(props).value,
  };
}

/**
 * Returns the api getter of the value part: it follows what it renders, the label of the selected
 * option (or that there is none), and the id it is given.
 *
 * @param service - The service of the select.
 */
export function useValueApi(service: SelectService): () => SelectApi<VuePropTypes> {
  const slice = useSelector(service, selectValueSlice);
  return () => {
    void slice.value;
    return connectSelect(service, normalizeProps);
  };
}

/**
 * Follows the slice of one item: whether it is selected and highlighted, and the select's `id`,
 * because the item's own id is built from it. Read `.value` in render; moving the highlight
 * changes the slice of the item that loses it and of the one that gains it, and of no other.
 *
 * @param service - The service of the select the item belongs to.
 * @param getValue - Reads the value of the item.
 */
export function useItemState(
  service: SelectService,
  getValue: () => string,
): ComputedRef<SelectItemState & { id: string | undefined }> {
  return useSelector(service, (snapshot) => ({
    ...selectSelectItemState(snapshot, getValue()),
    id: snapshot.props.id,
  }));
}

/**
 * Returns the api getter of an item. The getter depends on the item's own slice and connects the
 * plain service, so moving the highlight or choosing another value re-renders the items that gain
 * or lose it, and no other.
 *
 * @param service - The service of the select the item belongs to.
 * @param getValue - Reads the value of the item.
 */
export function useItemApi(
  service: SelectService,
  getValue: () => string,
): () => SelectApi<VuePropTypes> {
  const state = useItemState(service, getValue);
  return () => {
    void state.value;
    return connectSelect(service, normalizeProps);
  };
}

/**
 * Returns the api getter of the nearest select (`open`, `value`, `valueLabel`,
 * `highlightedValue`, `disabled`, `readOnly`, `required`, `invalid`, `side`, `align`, `setOpen`,
 * `setValue`, and the part prop getters). Returns a getter, so a read in a render function or
 * `computed` stays reactive and re-runs on every change, highlight moves included. Parts do not
 * use it: they subscribe to what they render.
 *
 * @example
 * ```ts
 * const getSelect = useSelect();
 * return () => h("output", getSelect().open ? "Open" : (getSelect().valueLabel ?? "Nothing chosen"));
 * ```
 */
export function useSelect(): () => SelectApi<VuePropTypes> {
  const service = useSelectService();
  return () => connectSelect(tracked(service), normalizeProps);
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
