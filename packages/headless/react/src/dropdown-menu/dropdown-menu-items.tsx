"use client";

import {
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type ComponentProps,
} from "react";
import {
  getDropdownMenuCheckedState,
  type DropdownMenuContext,
  type DropdownMenuProps as CoreDropdownMenuProps,
  type Snapshot,
} from "@kimak/core";
import type {
  DropdownMenuCheckboxItemProps as SpecCheckboxItemProps,
  DropdownMenuItemProps as SpecItemProps,
  DropdownMenuRadioGroupProps as SpecRadioGroupProps,
  DropdownMenuRadioItemProps as SpecRadioItemProps,
} from "@kimak/spec";
import { Primitive } from "../primitive.js";
import { useSelector } from "../use-selector.js";
import { useMergedProps } from "../use-merged-props.js";
import { usePresence } from "../use-presence.js";
import type { WithRender } from "../use-render.js";
import {
  DropdownMenuGroupContext,
  DropdownMenuItemContext,
  DropdownMenuRadioGroupContext,
  useDropdownMenuService,
  useDropdownMenuVariant,
  type DropdownMenuItemValue,
  type DropdownMenuRadioGroupValue,
} from "./context.js";
import {
  useItemApi,
  useStaticMenuApi,
  renderWithoutClickWhileDisabled,
  withoutClickWhileDisabled,
} from "./use-dropdown-menu-api.js";

/**
 * Props of {@link DropdownMenuItem}: `disabled`, `closeOnSelect`, `textValue`, the native `<div>`
 * attributes, and `render`.
 */
export interface DropdownMenuItemProps extends ComponentProps<"div">, SpecItemProps, WithRender {}

/**
 * Renders one `role="menuitem"` action of the menu. A click, Enter, or Space on it runs your
 * `onClick` and closes the menu. Render it as a link with `render={<a href="…" />}`.
 *
 * It re-renders only when it gains or loses the highlight or when its own props change, so
 * moving the highlight does not re-render the other items.
 */
export function DropdownMenuItem({
  render,
  id,
  disabled,
  closeOnSelect,
  textValue,
  ...props
}: DropdownMenuItemProps) {
  const generatedId = useId();
  const itemId = id ?? generatedId;
  const api = useItemApi(useDropdownMenuService(), itemId);
  const itemProps = useMergedProps(
    api.getItemProps({ id: itemId, disabled, closeOnSelect, textValue }),
    withoutClickWhileDisabled(props, disabled),
  );
  return (
    <Primitive.div render={renderWithoutClickWhileDisabled(render, disabled)} {...itemProps} />
  );
}

/**
 * Props of {@link DropdownMenuCheckboxItem}: `checked`, `onCheckedChange`, `disabled`,
 * `closeOnSelect`, `textValue`, the native `<div>` attributes, and `render`.
 */
export interface DropdownMenuCheckboxItemProps
  extends ComponentProps<"div">, SpecCheckboxItemProps, WithRender {}

/**
 * Renders one `role="menuitemcheckbox"` item. The parent owns the state: activating the item
 * reports the next state through `onCheckedChange` and the item shows `checked`. Unlike a plain
 * item it keeps the menu open, unless `closeOnSelect` is set. Put a `DropdownMenuItemIndicator`
 * inside to show the mark.
 */
export function DropdownMenuCheckboxItem({
  render,
  id,
  checked = false,
  onCheckedChange,
  disabled,
  closeOnSelect,
  textValue,
  children,
  ...props
}: DropdownMenuCheckboxItemProps) {
  const generatedId = useId();
  const itemId = id ?? generatedId;
  const api = useItemApi(useDropdownMenuService(), itemId);
  const itemProps = useMergedProps(
    api.getCheckboxItemProps({
      id: itemId,
      checked,
      onCheckedChange,
      disabled,
      closeOnSelect,
      textValue,
    }),
    withoutClickWhileDisabled(props, disabled),
  );
  // Memoized, so the indicator re-renders when the checked state changes and not with the item.
  const item = useMemo<DropdownMenuItemValue>(() => ({ checked }), [checked]);
  return (
    <DropdownMenuItemContext value={item}>
      <Primitive.div render={renderWithoutClickWhileDisabled(render, disabled)} {...itemProps}>
        {children}
      </Primitive.div>
    </DropdownMenuItemContext>
  );
}

/**
 * Props of {@link DropdownMenuRadioGroup}: `value`, `onValueChange`, the native `<div>`
 * attributes, and `render`.
 */
export interface DropdownMenuRadioGroupProps
  extends Omit<ComponentProps<"div">, "value" | "defaultValue">, SpecRadioGroupProps, WithRender {}

/**
 * Renders the `role="group"` `<div>` around radio items. The parent owns the state: the radio
 * item whose `value` equals `value` is checked, and activating another one reports its value
 * through `onValueChange`. Name the group with a `DropdownMenuLabel` inside a
 * `DropdownMenuGroup`, or with `aria-label`.
 */
export function DropdownMenuRadioGroup({
  render,
  value,
  onValueChange,
  ...props
}: DropdownMenuRadioGroupProps) {
  const api = useStaticMenuApi(useDropdownMenuService());
  const groupProps = useMergedProps(api.getRadioGroupProps(), props);

  // The callback goes through a ref so the context value, and with it every radio item, changes
  // only with `value`, not with each render of a parent that passes an inline function.
  const latest = useRef(onValueChange);
  useLayoutEffect(() => {
    latest.current = onValueChange;
  });
  const report = useCallback((next: string) => latest.current?.(next), []);
  const group = useMemo<DropdownMenuRadioGroupValue>(
    () => ({ value, onValueChange: report }),
    [value, report],
  );

  return (
    <DropdownMenuRadioGroupContext value={group}>
      <Primitive.div render={render} {...groupProps} />
    </DropdownMenuRadioGroupContext>
  );
}

/**
 * Props of {@link DropdownMenuRadioItem}: `value`, `disabled`, `closeOnSelect`, `textValue`, the
 * native `<div>` attributes, and `render`.
 */
export interface DropdownMenuRadioItemProps
  extends Omit<ComponentProps<"div">, "value" | "defaultValue">, SpecRadioItemProps, WithRender {}

/**
 * Renders one `role="menuitemradio"` item of a {@link DropdownMenuRadioGroup}. It is checked
 * while the group's value equals its own `value`, and keeps the menu open when activated unless
 * `closeOnSelect` is set. Put a `DropdownMenuItemIndicator` inside to show the mark.
 */
export function DropdownMenuRadioItem({
  render,
  id,
  value,
  disabled,
  closeOnSelect,
  textValue,
  children,
  ...props
}: DropdownMenuRadioItemProps) {
  const group = useContext(DropdownMenuRadioGroupContext);
  if (!group) {
    throw new Error("[kimak] DropdownMenuRadioItem must be wrapped in DropdownMenuRadioGroup");
  }
  const generatedId = useId();
  const itemId = id ?? generatedId;
  const api = useItemApi(useDropdownMenuService(), itemId);
  const itemProps = useMergedProps(
    api.getRadioItemProps({
      id: itemId,
      value,
      groupValue: group.value,
      onValueChange: group.onValueChange,
      disabled,
      closeOnSelect,
      textValue,
    }),
    withoutClickWhileDisabled(props, disabled),
  );
  const checked = group.value !== undefined && group.value === value;
  const item = useMemo<DropdownMenuItemValue>(() => ({ checked }), [checked]);
  return (
    <DropdownMenuItemContext value={item}>
      <Primitive.div render={renderWithoutClickWhileDisabled(render, disabled)} {...itemProps}>
        {children}
      </Primitive.div>
    </DropdownMenuItemContext>
  );
}

/** Props of {@link DropdownMenuItemIndicator}: the native `<span>` attributes, `render`, and `forceMount`. */
export type DropdownMenuItemIndicatorProps = WithRender<ComponentProps<"span">> & {
  /**
   * Keeps the indicator mounted while its item is not checked.
   *
   * @default false
   */
  forceMount?: boolean;
};

function useIndicatorItem(): DropdownMenuItemValue {
  const item = useContext(DropdownMenuItemContext);
  if (!item) {
    throw new Error(
      "[kimak] DropdownMenuItemIndicator must be wrapped in DropdownMenuCheckboxItem or DropdownMenuRadioItem",
    );
  }
  return item;
}

/**
 * Renders the decorative `<span aria-hidden>` mark of a checkbox item or a radio item. It is
 * rendered only while the item is checked or indeterminate, and stays mounted while it leaves
 * until its exit animation finishes. Its `data-state` follows the item's.
 */
export function DropdownMenuItemIndicator({
  render,
  forceMount,
  ...props
}: DropdownMenuItemIndicatorProps) {
  const item = useIndicatorItem();
  const api = useStaticMenuApi(useDropdownMenuService());
  const presence = usePresence(getDropdownMenuCheckedState(item.checked) !== "unchecked", {
    forceMount,
  });
  const indicatorProps = useMergedProps(
    api.getItemIndicatorProps({ checked: item.checked }),
    props,
    { ref: presence.ref },
  );

  if (!presence.mounted) return null;
  return <Primitive.span render={render} {...indicatorProps} />;
}

/** Props of {@link DropdownMenuGroup}: the native `<div>` attributes and `render`. */
export type DropdownMenuGroupProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the `role="group"` `<div>` that groups related items. It is labelled by the
 * {@link DropdownMenuLabel} inside it, while one is rendered.
 */
export function DropdownMenuGroup({ render, ...props }: DropdownMenuGroupProps) {
  const labelId = useId();
  const service = useDropdownMenuService();
  // The group references its label only while the label is in the DOM, so it follows that one
  // fact and not the whole menu.
  const selectLabelRendered = useCallback(
    (snapshot: Snapshot<DropdownMenuContext, CoreDropdownMenuProps>) =>
      snapshot.context.labels.has(labelId),
    [labelId],
  );
  useSelector(service, selectLabelRendered);
  const api = useStaticMenuApi(service);
  const groupProps = useMergedProps(api.getGroupProps({ labelId }), props);
  return (
    <DropdownMenuGroupContext value={labelId}>
      <Primitive.div render={render} {...groupProps} />
    </DropdownMenuGroupContext>
  );
}

/** Props of {@link DropdownMenuLabel}: the native `<div>` attributes and `render`. */
export type DropdownMenuLabelProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the visible name of a group. Inside a {@link DropdownMenuGroup} it takes the id the
 * group references, so an `id` prop is ignored there; alone it generates its own. It is not an
 * item: it cannot be highlighted or focused.
 */
export function DropdownMenuLabel({ render, id, ...props }: DropdownMenuLabelProps) {
  const generatedId = useId();
  const groupLabelId = useContext(DropdownMenuGroupContext);
  const api = useStaticMenuApi(useDropdownMenuService());
  const labelProps = useMergedProps(
    api.getLabelProps({ id: groupLabelId ?? id ?? generatedId }),
    props,
  );
  return <Primitive.div render={render} {...labelProps} />;
}

/** Props of {@link DropdownMenuSeparator}: the native `<div>` attributes and `render`. */
export type DropdownMenuSeparatorProps = WithRender<ComponentProps<"div">>;

/** Renders the `role="separator"` line between two sets of items. */
export function DropdownMenuSeparator({ render, ...props }: DropdownMenuSeparatorProps) {
  const api = useStaticMenuApi(useDropdownMenuService());
  const separatorProps = useMergedProps(api.getSeparatorProps(), props);
  return <Primitive.div render={render} {...separatorProps} />;
}

/** Props of {@link DropdownMenuShortcut}: the native `<span>` attributes and `render`. */
export type DropdownMenuShortcutProps = WithRender<ComponentProps<"span">>;

/**
 * Renders the `<span>` that shows the keyboard shortcut of the item it is in, such as `⌘K`. It
 * is decorative text: the menu does not bind the shortcut.
 */
export function DropdownMenuShortcut({ render, ...props }: DropdownMenuShortcutProps) {
  const { anatomy } = useDropdownMenuVariant();
  const shortcutProps = useMergedProps(anatomy.shortcut.attrs(), props);
  return <Primitive.span render={render} {...shortcutProps} />;
}
