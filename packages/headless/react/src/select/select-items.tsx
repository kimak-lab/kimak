"use client";

import { useCallback, useContext, useId, useMemo, type ComponentProps } from "react";
import {
  selectSelectItemState,
  type SelectContext,
  type SelectProps as CoreSelectProps,
  type Snapshot,
} from "@kimak/core";
import type { SelectItemProps as SpecItemProps } from "@kimak/spec";
import { Primitive } from "../primitive.js";
import { useMergedProps } from "../use-merged-props.js";
import { usePresence } from "../use-presence.js";
import type { WithRender } from "../use-render.js";
import { useSelector } from "../use-selector.js";
import {
  SelectGroupContext,
  SelectItemContext,
  useSelectService,
  type SelectItemValue,
} from "./context.js";
import {
  renderWithoutClickWhileDisabled,
  useItemApi,
  useStaticSelectApi,
  withoutClickWhileDisabled,
} from "./use-select-api.js";

/**
 * Props of {@link SelectItem}: `value`, `disabled`, `textValue`, the native `<div>` attributes,
 * and `render`.
 */
export interface SelectItemProps
  extends Omit<ComponentProps<"div">, "defaultValue">, SpecItemProps, WithRender {}

/**
 * Renders one `role="option"` of the list. A click, Enter, or Space on it selects its value and
 * closes the list. Put a `SelectItemText` inside it to name the option, and a
 * `SelectItemIndicator` to mark the selected one.
 *
 * It re-renders only when it gains or loses the highlight or the selection, or when its own
 * props change, so moving the highlight does not re-render the other items.
 */
export function SelectItem({
  render,
  value,
  disabled,
  textValue,
  children,
  ...props
}: SelectItemProps) {
  const api = useItemApi(useSelectService(), value);
  const itemProps = useMergedProps(
    api.getItemProps({ value, disabled, textValue }),
    withoutClickWhileDisabled(props, disabled),
  );
  // Memoized on the value, so the text and the indicator inside re-render with their own
  // subscriptions and not with the item.
  const item = useMemo<SelectItemValue>(() => ({ value }), [value]);
  return (
    <SelectItemContext value={item}>
      <Primitive.div render={renderWithoutClickWhileDisabled(render, disabled)} {...itemProps}>
        {children}
      </Primitive.div>
    </SelectItemContext>
  );
}

function useItemValue(part: string): SelectItemValue {
  const item = useContext(SelectItemContext);
  if (!item) throw new Error(`[kimak] ${part} must be wrapped in SelectItem`);
  return item;
}

/** Props of {@link SelectItemText}: the native `<span>` attributes and `render`. */
export type SelectItemTextProps = WithRender<ComponentProps<"span">>;

/**
 * Renders the `<span>` that holds the label of an option. It is the text the trigger shows while
 * the option is selected and the text typeahead matches, so put icons and badges outside it.
 */
export function SelectItemText({ render, ...props }: SelectItemTextProps) {
  const item = useItemValue("SelectItemText");
  const api = useStaticSelectApi(useSelectService());
  const textProps = useMergedProps(api.getItemTextProps({ value: item.value }), props);
  return <Primitive.span render={render} {...textProps} />;
}

/** Props of {@link SelectItemIndicator}: the native `<span>` attributes, `render`, and `forceMount`. */
export type SelectItemIndicatorProps = WithRender<ComponentProps<"span">> & {
  /**
   * Keeps the indicator mounted while its item is not selected.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the decorative `<span aria-hidden>` mark of an option. It is rendered only inside the
 * selected item, and stays mounted while it leaves until its exit animation finishes. Put your
 * icon inside, or leave it empty for the Tailwind recipe to draw a check.
 */
export function SelectItemIndicator({ render, forceMount, ...props }: SelectItemIndicatorProps) {
  const item = useItemValue("SelectItemIndicator");
  const service = useSelectService();
  const selectSelected = useCallback(
    (snapshot: Snapshot<SelectContext, CoreSelectProps>) =>
      selectSelectItemState(snapshot, item.value).selected,
    [item.value],
  );
  const selected = useSelector(service, selectSelected);
  const api = useStaticSelectApi(service);
  const presence = usePresence(selected, { forceMount });
  const indicatorProps = useMergedProps(api.getItemIndicatorProps({ selected }), props, {
    ref: presence.ref,
  });

  if (!presence.mounted) return null;
  return <Primitive.span render={render} {...indicatorProps} />;
}

/** Props of {@link SelectGroup}: the native `<div>` attributes and `render`. */
export type SelectGroupProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the `role="group"` `<div>` that groups related options. It is labelled by the
 * {@link SelectLabel} inside it, while one is rendered.
 */
export function SelectGroup({ render, ...props }: SelectGroupProps) {
  const labelId = useId();
  const service = useSelectService();
  // The group references its label only while the label is in the DOM, so it follows that one
  // fact and not the whole select.
  const selectLabelRendered = useCallback(
    (snapshot: Snapshot<SelectContext, CoreSelectProps>) => snapshot.context.labels.has(labelId),
    [labelId],
  );
  useSelector(service, selectLabelRendered);
  const api = useStaticSelectApi(service);
  const groupProps = useMergedProps(api.getGroupProps({ labelId }), props);
  return (
    <SelectGroupContext value={labelId}>
      <Primitive.div render={render} {...groupProps} />
    </SelectGroupContext>
  );
}

/** Props of {@link SelectLabel}: the native `<div>` attributes and `render`. */
export type SelectLabelProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the visible name of a group. Inside a {@link SelectGroup} it takes the id the group
 * references, so an `id` prop is ignored there; alone it generates its own. It is not an option:
 * it cannot be highlighted or chosen.
 */
export function SelectLabel({ render, id, ...props }: SelectLabelProps) {
  const generatedId = useId();
  const groupLabelId = useContext(SelectGroupContext);
  const api = useStaticSelectApi(useSelectService());
  const labelProps = useMergedProps(
    api.getLabelProps({ id: groupLabelId ?? id ?? generatedId }),
    props,
  );
  return <Primitive.div render={render} {...labelProps} />;
}

/** Props of {@link SelectSeparator}: the native `<div>` attributes and `render`. */
export type SelectSeparatorProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the line between two sets of options. It is decoration, hidden from assistive
 * technology (`aria-hidden`): a listbox may contain only options and groups.
 */
export function SelectSeparator({ render, ...props }: SelectSeparatorProps) {
  const api = useStaticSelectApi(useSelectService());
  const separatorProps = useMergedProps(api.getSeparatorProps(), props);
  return <Primitive.div render={render} {...separatorProps} />;
}
