"use client";

import { cloneElement, isValidElement, useCallback } from "react";
import {
  connectSelect,
  getSelectIds,
  getSelectValue,
  getSelectValueLabel,
  selectSelectItemState,
  type SelectApi,
  type SelectContext,
  type SelectProps as CoreSelectProps,
  type SelectService,
  type Snapshot,
} from "@kimak/core";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import type { RenderProp } from "../use-render.js";
import { useSelector } from "../use-selector.js";
import { useSnapshot } from "../use-snapshot.js";
import { useSelectService } from "./context.js";

type SelectSnapshot = Snapshot<SelectContext, CoreSelectProps>;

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
 * leaves out the highlight, which moves on every arrow key and pointer move and which only
 * items show; the callbacks, whose identity changes with every render of the root; the `items`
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
 * Connects `service` for a structural part: the trigger, the positioner, or the content. The part
 * re-renders when anything it is built from changes, but not when the highlight moves or a value
 * is chosen that leaves `data-placeholder` as it was.
 */
export function useSelectApi(service: SelectService): SelectApi<ReactPropTypes> {
  useSelector(service, selectShell);
  return connectSelect(service, normalizeProps);
}

/**
 * Connects `service` for a part whose props never change with the select's state (a separator, a
 * label, an item text). It does not subscribe, so the part renders only with its parent.
 */
export function useStaticSelectApi(service: SelectService): SelectApi<ReactPropTypes> {
  return connectSelect(service, normalizeProps);
}

/**
 * Connects `service` for the value part: it follows what it renders, the label of the selected
 * option (or that there is none), and the id it is given.
 */
export function useValueApi(service: SelectService): SelectApi<ReactPropTypes> {
  useSelector(service, selectValueSlice);
  return connectSelect(service, normalizeProps);
}

function selectValueSlice({ context, props }: SelectSnapshot) {
  return {
    label: getSelectValueLabel(context, props),
    id: getSelectIds(props).value,
  };
}

/**
 * Connects `service` for an item. The item subscribes to its own slice, selected and
 * highlighted, so moving the highlight or choosing another value re-renders the items that gain
 * or lose it, and no other. The select's `id` is part of the slice, because the item's own id
 * is built from it.
 *
 * @param service - The service of the select the item belongs to.
 * @param value - The value of the item.
 */
export function useItemApi(service: SelectService, value: string): SelectApi<ReactPropTypes> {
  const selectItemState = useCallback(
    (snapshot: SelectSnapshot) => ({
      ...selectSelectItemState(snapshot, value),
      id: snapshot.props.id,
    }),
    [value],
  );
  useSelector(service, selectItemState);
  return connectSelect(service, normalizeProps);
}

/**
 * Returns the api of the nearest `SelectRoot` (`open`, `value`, `valueLabel`, `highlightedValue`,
 * `disabled`, `readOnly`, `required`, `invalid`, `side`, `align`, `setOpen`, `setValue`, and the
 * part prop getters) and re-renders the caller on every change, highlight moves included. Parts
 * do not use it: they subscribe to what they render.
 *
 * @example
 * ```tsx
 * function Status() {
 *   const select = useSelect();
 *   return <output>{select.open ? "Open" : select.valueLabel ?? "Nothing chosen"}</output>;
 * }
 * ```
 */
export function useSelect(): SelectApi<ReactPropTypes> {
  const service = useSelectService();
  useSnapshot(service);
  return connectSelect(service, normalizeProps);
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
