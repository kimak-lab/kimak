"use client";

import { cloneElement, isValidElement, useCallback } from "react";
import {
  connectCombobox,
  getComboboxInputValue,
  getComboboxValue,
  isComboboxOpen,
  selectComboboxItemState,
  type ComboboxApi,
  type ComboboxContext,
  type ComboboxProps as CoreComboboxProps,
  type ComboboxService,
  type Snapshot,
} from "@kimak/core";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import type { RenderProp } from "../use-render.js";
import { useSelector } from "../use-selector.js";
import { useSnapshot } from "../use-snapshot.js";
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
 * whose identity changes with every render of the root; the `items` array, which only the label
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

function useApiFor(
  service: ComboboxService,
  selector: (snapshot: ComboboxSnapshot) => Record<string, unknown>,
): ComboboxApi<ReactPropTypes> {
  useSelector(service, selector);
  return connectCombobox(service, normalizeProps);
}

/**
 * Connects `service` for a part that shows the shell only: the trigger, the list, a group.
 * It re-renders when anything it is built from changes, but not when the highlight moves, the
 * text changes, or a value is chosen.
 */
export function useComboboxApi(service: ComboboxService): ComboboxApi<ReactPropTypes> {
  return useApiFor(service, comboboxShell);
}

/** Connects `service` for the control: the shell and the focus. */
export function useControlApi(service: ComboboxService): ComboboxApi<ReactPropTypes> {
  return useApiFor(service, selectControl);
}

/** Connects `service` for the positioner and the content: the shell and the measured placement. */
export function usePlacementApi(service: ComboboxService): ComboboxApi<ReactPropTypes> {
  return useApiFor(service, selectPlacement);
}

/** Connects `service` for the clear button: the shell and whether there is something to clear. */
export function useClearApi(service: ComboboxService): ComboboxApi<ReactPropTypes> {
  return useApiFor(service, selectClear);
}

/** Connects `service` for the empty part: the shell and whether the list holds no items. */
export function useEmptyApi(service: ComboboxService): ComboboxApi<ReactPropTypes> {
  return useApiFor(service, selectEmpty);
}

/**
 * Connects `service` for the input and its hidden inputs: the shell, the text, the selected
 * values, and the highlighted option.
 */
export function useInputApi(service: ComboboxService): ComboboxApi<ReactPropTypes> {
  return useApiFor(service, selectInput);
}

/**
 * Connects `service` for a part whose props never change with the combobox's state (a separator,
 * a label). It does not subscribe, so the part renders only with its parent.
 */
export function useStaticComboboxApi(service: ComboboxService): ComboboxApi<ReactPropTypes> {
  return connectCombobox(service, normalizeProps);
}

const selectComboboxId = (snapshot: ComboboxSnapshot) => snapshot.props.id;

/**
 * Connects `service` for the text of an item: it follows the combobox's `id`, which its own id
 * is built from, and nothing else.
 */
export function useItemTextApi(service: ComboboxService): ComboboxApi<ReactPropTypes> {
  useSelector(service, selectComboboxId);
  return connectCombobox(service, normalizeProps);
}

/**
 * Connects `service` for an item. The item subscribes to its own slice, selected and
 * highlighted, so moving the highlight or choosing another value re-renders the items that gain
 * or lose it, and no other. The combobox's `id` is part of the slice, because the item's own id
 * is built from it.
 *
 * @param service - The service of the combobox the item belongs to.
 * @param value - The value of the item.
 */
export function useItemApi(service: ComboboxService, value: string): ComboboxApi<ReactPropTypes> {
  const selectItemState = useCallback(
    (snapshot: ComboboxSnapshot) => ({
      ...selectComboboxItemState(snapshot, value),
      id: snapshot.props.id,
    }),
    [value],
  );
  useSelector(service, selectItemState);
  return connectCombobox(service, normalizeProps);
}

/**
 * Returns the api of the nearest `ComboboxRoot` (`open`, `value`, `inputValue`, `filtering`,
 * `empty`, `clearable`, `highlightedValue`, `disabled`, `readOnly`, `required`, `invalid`,
 * `side`, `align`, `getValueLabel`, `setOpen`, `setValue`, `setInputValue`, and the part prop
 * getters) and re-renders the caller on every change, highlight moves and keystrokes included.
 * Parts do not use it: they subscribe to what they render.
 *
 * @example
 * ```tsx
 * function SelectedFruits() {
 *   const combobox = useCombobox();
 *   return <p>{combobox.value.map(combobox.getValueLabel).join(", ")}</p>;
 * }
 * ```
 */
export function useCombobox(): ComboboxApi<ReactPropTypes> {
  const service = useComboboxService();
  useSnapshot(service);
  return connectCombobox(service, normalizeProps);
}

/**
 * The host props of an item, without the consumer's `onClick` while the item is disabled. A
 * disabled item is a `div`, which the browser does not keep from firing `click`, and core's
 * handler cannot stop the consumer's handler that runs after it, so the adapter drops it: a
 * click on a disabled item does nothing.
 */
export function withoutClickWhileDisabled<T extends object>(
  props: T,
  disabled: boolean | undefined,
): T {
  return disabled ? { ...props, onClick: undefined } : props;
}

/**
 * The `render` prop of an item while it is disabled: an element loses its own `onClick`, for the
 * same reason as in {@link withoutClickWhileDisabled}. A `render` function owns the element it
 * returns, so its handlers cannot be reached and it is passed through.
 */
export function renderWithoutClickWhileDisabled(
  render: RenderProp | undefined,
  disabled: boolean | undefined,
): RenderProp | undefined {
  if (!disabled || !isValidElement(render)) return render;
  return cloneElement(render, { onClick: undefined } as object);
}
