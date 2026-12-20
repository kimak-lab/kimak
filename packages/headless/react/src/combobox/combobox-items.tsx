"use client";

import {
  memo,
  useCallback,
  useContext,
  useId,
  useMemo,
  type ComponentProps,
  type ReactNode,
} from "react";
import {
  selectComboboxItemState,
  type ComboboxContext,
  type ComboboxItemData,
  type ComboboxProps as CoreComboboxProps,
  type Snapshot,
} from "@kimak/core";
import type { ComboboxItemProps as SpecItemProps } from "@kimak/spec";
import { Primitive } from "../primitive.js";
import { useMergedProps } from "../use-merged-props.js";
import { usePresence } from "../use-presence.js";
import type { WithRender } from "../use-render.js";
import { useSelector } from "../use-selector.js";
import {
  ComboboxGroupContext,
  ComboboxItemContext,
  useComboboxService,
  type ComboboxItemValue,
} from "./context.js";
import {
  renderWithoutClickWhileDisabled,
  useComboboxApi,
  useEmptyApi,
  useItemApi,
  useItemTextApi,
  useStaticComboboxApi,
  withoutClickWhileDisabled,
} from "./use-combobox-api.js";
import { useVisibleItems, type ComboboxItemFilter } from "./use-combobox-items.js";

/**
 * Renders one visible option of the list. Return an item (and what it holds) for `item`; the
 * list keys it by `item.value`, so the renderer needs no `key`. `index` is the position among the
 * visible options.
 */
export type ComboboxItemRenderer = (item: ComboboxItemData, index: number) => ReactNode;

/**
 * Props of {@link ComboboxList}: the native `<div>` attributes, `render`, `filter`, and
 * `children`, which is either what to render or an item renderer.
 */
export type ComboboxListProps = WithRender<Omit<ComponentProps<"div">, "children">> & {
  /**
   * The options, or what renders them. A function is called for each visible option of the
   * root's `items`: those that match the text of the input while the combobox is filtering, all
   * of them otherwise. Elements are rendered as they are, and then the consumer renders the
   * options that match.
   */
  children?: ReactNode | ComboboxItemRenderer;
  /**
   * Decides which options match the text, for an item renderer. Defaults to finding the text
   * anywhere in the label, ignoring case and accents (`createComboboxFilter().contains`). `null`
   * renders every option always, for `items` that already come filtered from a server. Pass a
   * stable function.
   */
  filter?: ComboboxItemFilter | null;
};

/**
 * One rendered option of an item renderer. Behind `memo`, so an option that stays in the list
 * keeps its element when the text changes: it re-renders only when its item, its position, or
 * the renderer changes. Keep the `items` objects stable for it to work.
 */
const ComboboxRenderedItem = memo(function ComboboxRenderedItem({
  item,
  index,
  renderItem,
}: {
  item: ComboboxItemData;
  index: number;
  renderItem: ComboboxItemRenderer;
}) {
  return <>{renderItem(item, index)}</>;
});

/**
 * Renders the `role="listbox"` that holds the items, the groups, and the separators. Keep it
 * rendered while the popup is open, even when it holds no items: the empty message is a sibling
 * of it. It is named by the field's label inside a field; otherwise pass an `aria-label` or
 * `aria-labelledby`.
 *
 * With a function as `children` and `items` on the root it renders the visible options itself:
 * typing narrows the list, and an option that stays in it does not re-render. The list
 * re-renders only when the visible options change, and not when the highlight moves.
 *
 * @example
 * ```tsx
 * <ComboboxList aria-label="Fruits">
 *   {(item) => <ComboboxItem value={item.value}>{item.label}</ComboboxItem>}
 * </ComboboxList>
 * ```
 */
export function ComboboxList({ render, filter, children, ...props }: ComboboxListProps) {
  const service = useComboboxService();
  const api = useComboboxApi(service);
  const renderItem = typeof children === "function" ? children : null;
  // A list of elements does not follow the text: only an item renderer needs the options.
  const visible = useVisibleItems(filter, renderItem !== null);
  const listProps = useMergedProps(api.getListProps(), props);
  return (
    <Primitive.div render={render} {...listProps}>
      {renderItem
        ? visible.map((item, index) => (
            <ComboboxRenderedItem
              key={item.value}
              item={item}
              index={index}
              renderItem={renderItem}
            />
          ))
        : (children as ReactNode)}
    </Primitive.div>
  );
}

/**
 * Props of {@link ComboboxItem}: `value`, `disabled`, `textValue`, the native `<div>`
 * attributes, and `render`.
 */
export interface ComboboxItemProps
  extends Omit<ComponentProps<"div">, "defaultValue">, SpecItemProps, WithRender {}

/**
 * Renders one `role="option"` of the list. A click on it, or Enter while it is highlighted,
 * chooses its value. It never takes focus: the combobox highlights it with
 * `aria-activedescendant`. Put a `ComboboxItemText` inside it to name the option, and a
 * `ComboboxItemIndicator` to mark the selected one.
 *
 * It re-renders only when it gains or loses the highlight or the selection, or when its own
 * props change, so moving the highlight or typing does not re-render the other items.
 */
export function ComboboxItem({
  render,
  value,
  disabled,
  textValue,
  children,
  ...props
}: ComboboxItemProps) {
  const api = useItemApi(useComboboxService(), value);
  const itemProps = useMergedProps(
    api.getItemProps({ value, disabled, textValue }),
    withoutClickWhileDisabled(props, disabled),
  );
  // Memoized on the value, so the text and the indicator inside re-render with their own
  // subscriptions and not with the item.
  const item = useMemo<ComboboxItemValue>(() => ({ value }), [value]);
  return (
    <ComboboxItemContext value={item}>
      <Primitive.div render={renderWithoutClickWhileDisabled(render, disabled)} {...itemProps}>
        {children}
      </Primitive.div>
    </ComboboxItemContext>
  );
}

function useItemValue(part: string): ComboboxItemValue {
  const item = useContext(ComboboxItemContext);
  if (!item) throw new Error(`[kimak] ${part} must be wrapped in ComboboxItem`);
  return item;
}

/** Props of {@link ComboboxItemText}: the native `<span>` attributes and `render`. */
export type ComboboxItemTextProps = WithRender<ComponentProps<"span">>;

/**
 * Renders the `<span>` that holds the label of an option. It is the text the input shows while
 * the option is selected, so put icons and badges outside it.
 */
export function ComboboxItemText({ render, ...props }: ComboboxItemTextProps) {
  const item = useItemValue("ComboboxItemText");
  const api = useItemTextApi(useComboboxService());
  const textProps = useMergedProps(api.getItemTextProps({ value: item.value }), props);
  return <Primitive.span render={render} {...textProps} />;
}

/** Props of {@link ComboboxItemIndicator}: the native `<span>` attributes, `render`, and `forceMount`. */
export type ComboboxItemIndicatorProps = WithRender<ComponentProps<"span">> & {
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
export function ComboboxItemIndicator({
  render,
  forceMount,
  ...props
}: ComboboxItemIndicatorProps) {
  const item = useItemValue("ComboboxItemIndicator");
  const service = useComboboxService();
  const selectSelected = useCallback(
    (snapshot: Snapshot<ComboboxContext, CoreComboboxProps>) =>
      selectComboboxItemState(snapshot, item.value).selected,
    [item.value],
  );
  const selected = useSelector(service, selectSelected);
  const api = useStaticComboboxApi(service);
  const presence = usePresence(selected, { forceMount });
  const indicatorProps = useMergedProps(api.getItemIndicatorProps({ selected }), props, {
    ref: presence.ref,
  });

  if (!presence.mounted) return null;
  return <Primitive.span render={render} {...indicatorProps} />;
}

/** Props of {@link ComboboxEmpty}: the native `<div>` attributes, `render`, and `forceMount`. */
export type ComboboxEmptyProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the part mounted, `hidden`, while the list holds items.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the message shown while the list holds no items, such as "No results". Put it next to
 * the list, inside the content, not inside the list: a listbox may contain only options and
 * groups. Its text is announced once through the shared live region when it appears. It stays
 * mounted while it leaves until its exit animation finishes.
 */
export function ComboboxEmpty({ render, forceMount, ...props }: ComboboxEmptyProps) {
  const api = useEmptyApi(useComboboxService());
  const presence = usePresence(api.empty, { forceMount });
  const emptyProps = useMergedProps(api.getEmptyProps({ forceMount }), props, {
    ref: presence.ref,
  });

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...emptyProps} />;
}

/** Props of {@link ComboboxGroup}: the native `<div>` attributes and `render`. */
export type ComboboxGroupProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the `role="group"` `<div>` that groups related options. It is labelled by the
 * {@link ComboboxLabel} inside it, while one is rendered.
 */
export function ComboboxGroup({ render, ...props }: ComboboxGroupProps) {
  const labelId = useId();
  const service = useComboboxService();
  // The group references its label only while the label is in the DOM, so it follows that one
  // fact and not the whole combobox.
  const selectLabelRendered = useCallback(
    (snapshot: Snapshot<ComboboxContext, CoreComboboxProps>) =>
      snapshot.context.labels.has(labelId),
    [labelId],
  );
  useSelector(service, selectLabelRendered);
  const api = useStaticComboboxApi(service);
  const groupProps = useMergedProps(api.getGroupProps({ labelId }), props);
  return (
    <ComboboxGroupContext value={labelId}>
      <Primitive.div render={render} {...groupProps} />
    </ComboboxGroupContext>
  );
}

/** Props of {@link ComboboxLabel}: the native `<div>` attributes and `render`. */
export type ComboboxLabelProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the visible name of a group. Inside a {@link ComboboxGroup} it takes the id the group
 * references, so an `id` prop is ignored there; alone it generates its own. It is not an option:
 * it cannot be highlighted or chosen.
 */
export function ComboboxLabel({ render, id, ...props }: ComboboxLabelProps) {
  const generatedId = useId();
  const groupLabelId = useContext(ComboboxGroupContext);
  const api = useStaticComboboxApi(useComboboxService());
  const labelProps = useMergedProps(
    api.getLabelProps({ id: groupLabelId ?? id ?? generatedId }),
    props,
  );
  return <Primitive.div render={render} {...labelProps} />;
}

/** Props of {@link ComboboxSeparator}: the native `<div>` attributes and `render`. */
export type ComboboxSeparatorProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the line between two sets of options. It is decoration, hidden from assistive
 * technology (`aria-hidden`): a listbox may contain only options and groups.
 */
export function ComboboxSeparator({ render, ...props }: ComboboxSeparatorProps) {
  const api = useStaticComboboxApi(useComboboxService());
  const separatorProps = useMergedProps(api.getSeparatorProps(), props);
  return <Primitive.div render={render} {...separatorProps} />;
}
