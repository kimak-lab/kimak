"use client";

import { mergeProps } from "@kimak/headless-react";
import {
  DropdownMenuArrow,
  DropdownMenuCheckboxItem as DropdownMenuCheckboxItemPart,
  DropdownMenuContent as DropdownMenuContentPart,
  DropdownMenuItem as DropdownMenuItemPart,
  DropdownMenuItemIndicator,
  DropdownMenuLabel as DropdownMenuLabelPart,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem as DropdownMenuRadioItemPart,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent as DropdownMenuSubContentPart,
  DropdownMenuSubPositioner,
  DropdownMenuSubTrigger as DropdownMenuSubTriggerPart,
  DropdownMenuTrigger,
  DropdownMenuGroup,
  type DropdownMenuCheckboxItemProps as DropdownMenuCheckboxItemPartProps,
  type DropdownMenuContentProps as DropdownMenuContentPartProps,
  type DropdownMenuItemProps as DropdownMenuItemPartProps,
  type DropdownMenuLabelProps as DropdownMenuLabelPartProps,
  type DropdownMenuPositionerProps,
  type DropdownMenuRadioItemProps as DropdownMenuRadioItemPartProps,
  type DropdownMenuRootProps,
  type DropdownMenuSubContentProps as DropdownMenuSubContentPartProps,
  type DropdownMenuSubPositionerProps,
  type DropdownMenuSubTriggerProps as DropdownMenuSubTriggerPartProps,
} from "@kimak/headless-react/dropdown-menu";
import {
  dropdownMenuItemAttrs,
  dropdownMenuLabelAttrs,
  dropdownMenuSubTriggerAttrs,
  type DropdownMenuItemVariant,
} from "./dropdown-menu-attrs.js";

/** Props of {@link DropdownMenu}: the dropdown menu machine props (`open`, `modal`, `side`, …) and the parts. */
export type DropdownMenuProps = DropdownMenuRootProps;

/**
 * The dropdown menu root: runs the machine and provides it to `DropdownMenuTrigger`,
 * `DropdownMenuContent`, and the other parts. Renders no DOM.
 *
 * The parts are also available as static members (`DropdownMenu.Trigger`,
 * `DropdownMenu.Content`, …) for client components. From a Server Component use the flat names.
 *
 * @example
 * ```tsx
 * <DropdownMenu>
 *   <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
 *   <DropdownMenuContent>
 *     <DropdownMenuLabel>Edit</DropdownMenuLabel>
 *     <DropdownMenuItem>Copy <DropdownMenuShortcut>⌘C</DropdownMenuShortcut></DropdownMenuItem>
 *     <DropdownMenuSeparator />
 *     <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
 *   </DropdownMenuContent>
 * </DropdownMenu>
 * ```
 */
export function DropdownMenu(props: DropdownMenuProps) {
  return <DropdownMenuRoot {...props} />;
}

/** Props of {@link DropdownMenuContent}: the headless content props plus the bundled parts' options. */
export interface DropdownMenuContentProps extends DropdownMenuContentPartProps {
  /**
   * The portal target.
   *
   * @default document.body
   */
  container?: HTMLElement | null;
  /**
   * Renders an arrow that points at the trigger. It sits in the positioner next to the content,
   * so the content's own scrolling does not clip it.
   *
   * @default false
   */
  showArrow?: boolean;
  /** Props forwarded to the positioner `<div>` that wraps the content. */
  positionerProps?: Omit<DropdownMenuPositionerProps, "forceMount">;
}

/**
 * The menu panel with its plumbing: a portal, the positioner, and the `role="menu"` content in
 * one part. Props other than the ones listed go to the content.
 */
export function DropdownMenuContent({
  container,
  showArrow = false,
  positionerProps,
  forceMount,
  ...props
}: DropdownMenuContentProps) {
  return (
    <DropdownMenuPortal container={container}>
      <DropdownMenuPositioner forceMount={forceMount} {...positionerProps}>
        <DropdownMenuContentPart forceMount={forceMount} {...props} />
        {showArrow ? <DropdownMenuArrow /> : null}
      </DropdownMenuPositioner>
    </DropdownMenuPortal>
  );
}

/** Props of {@link DropdownMenuItem}: the headless item props plus the look props. */
export interface DropdownMenuItemProps extends DropdownMenuItemPartProps {
  /**
   * The look, written as `data-variant`. A `data-variant` attribute passed directly wins.
   * `destructive` is for an action that deletes something.
   *
   * @default "default"
   */
  variant?: DropdownMenuItemVariant;
  /**
   * Indents the item by the width of the indicator column of a checkbox item or a radio item,
   * written as `data-inset`.
   *
   * @default false
   */
  inset?: boolean;
}

/**
 * One action of the menu. A click, Enter, or Space on it runs your `onClick` and closes the
 * menu. Render it as a link with `render={<a href="…" />}`. Put a `DropdownMenuShortcut` inside
 * to show its keyboard shortcut.
 */
export function DropdownMenuItem({ variant, inset, ...props }: DropdownMenuItemProps) {
  return <DropdownMenuItemPart {...mergeProps(dropdownMenuItemAttrs({ variant, inset }), props)} />;
}

/** Props of {@link DropdownMenuCheckboxItem}: the headless checkbox item props. */
export type DropdownMenuCheckboxItemProps = DropdownMenuCheckboxItemPartProps;

/**
 * An item that toggles an on/off setting, with its check mark: the headless checkbox item with a
 * `DropdownMenuItemIndicator` in front of its children. The recipe draws a check, or a dash while
 * the state is `"indeterminate"`. The parent owns the state: pass `checked` and
 * `onCheckedChange`.
 */
export function DropdownMenuCheckboxItem({ children, ...props }: DropdownMenuCheckboxItemProps) {
  return (
    <DropdownMenuCheckboxItemPart {...props}>
      <DropdownMenuItemIndicator />
      {children}
    </DropdownMenuCheckboxItemPart>
  );
}

/** Props of {@link DropdownMenuRadioItem}: the headless radio item props. */
export type DropdownMenuRadioItemProps = DropdownMenuRadioItemPartProps;

/**
 * An item that selects one value of its `DropdownMenuRadioGroup`, with its mark: the headless
 * radio item with a `DropdownMenuItemIndicator` in front of its children. The recipe draws a dot.
 */
export function DropdownMenuRadioItem({ children, ...props }: DropdownMenuRadioItemProps) {
  return (
    <DropdownMenuRadioItemPart {...props}>
      <DropdownMenuItemIndicator />
      {children}
    </DropdownMenuRadioItemPart>
  );
}

/** Props of {@link DropdownMenuLabel}: the headless label props plus `inset`. */
export interface DropdownMenuLabelProps extends DropdownMenuLabelPartProps {
  /**
   * Indents the label so its text lines up with items that have an indicator, written as
   * `data-inset`.
   *
   * @default false
   */
  inset?: boolean;
}

/**
 * The visible name of a group, or of the menu. Inside a `DropdownMenuGroup` it names the group.
 */
export function DropdownMenuLabel({ inset, ...props }: DropdownMenuLabelProps) {
  return <DropdownMenuLabelPart {...mergeProps(dropdownMenuLabelAttrs({ inset }), props)} />;
}

/** Props of {@link DropdownMenuSubTrigger}: the headless sub trigger props plus `inset`. */
export interface DropdownMenuSubTriggerProps extends DropdownMenuSubTriggerPartProps {
  /**
   * Indents the sub trigger so its text lines up with items that have an indicator, written as
   * `data-inset`.
   *
   * @default false
   */
  inset?: boolean;
}

/**
 * The item that opens a submenu. The recipe draws a chevron at its end that points toward the
 * submenu, also in right-to-left text.
 */
export function DropdownMenuSubTrigger({ inset, ...props }: DropdownMenuSubTriggerProps) {
  return (
    <DropdownMenuSubTriggerPart {...mergeProps(dropdownMenuSubTriggerAttrs({ inset }), props)} />
  );
}

/** Props of {@link DropdownMenuSubContent}: the headless sub content props plus the bundled parts' options. */
export interface DropdownMenuSubContentProps extends DropdownMenuSubContentPartProps {
  /**
   * The portal target.
   *
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Props forwarded to the sub positioner `<div>` that wraps the content. */
  positionerProps?: Omit<DropdownMenuSubPositionerProps, "forceMount">;
}

/**
 * The submenu panel with its plumbing: a portal, the sub positioner, and the `role="menu"` sub
 * content in one part. Props other than the ones listed go to the sub content.
 */
export function DropdownMenuSubContent({
  container,
  positionerProps,
  forceMount,
  ...props
}: DropdownMenuSubContentProps) {
  return (
    <DropdownMenuPortal container={container}>
      <DropdownMenuSubPositioner forceMount={forceMount} {...positionerProps}>
        <DropdownMenuSubContentPart forceMount={forceMount} {...props} />
      </DropdownMenuSubPositioner>
    </DropdownMenuPortal>
  );
}

/** The headless root. Same as {@link DropdownMenu} itself. */
DropdownMenu.Root = DropdownMenuRoot;
/** The trigger button. Same as `DropdownMenuTrigger`. */
DropdownMenu.Trigger = DropdownMenuTrigger;
/** The portalled, positioned menu panel. Same as {@link DropdownMenuContent}. */
DropdownMenu.Content = DropdownMenuContent;
/** A group of items. Same as `DropdownMenuGroup`. */
DropdownMenu.Group = DropdownMenuGroup;
/** The name of a group. Same as {@link DropdownMenuLabel}. */
DropdownMenu.Label = DropdownMenuLabel;
/** An action. Same as {@link DropdownMenuItem}. */
DropdownMenu.Item = DropdownMenuItem;
/** An on/off item with its check mark. Same as {@link DropdownMenuCheckboxItem}. */
DropdownMenu.CheckboxItem = DropdownMenuCheckboxItem;
/** The group of radio items. Same as `DropdownMenuRadioGroup`. */
DropdownMenu.RadioGroup = DropdownMenuRadioGroup;
/** A radio item with its mark. Same as {@link DropdownMenuRadioItem}. */
DropdownMenu.RadioItem = DropdownMenuRadioItem;
/** The line between two sets of items. Same as `DropdownMenuSeparator`. */
DropdownMenu.Separator = DropdownMenuSeparator;
/** The keyboard shortcut text of an item. Same as `DropdownMenuShortcut`. */
DropdownMenu.Shortcut = DropdownMenuShortcut;
/** The root of a submenu. Same as `DropdownMenuSub`. */
DropdownMenu.Sub = DropdownMenuSub;
/** The item that opens a submenu. Same as {@link DropdownMenuSubTrigger}. */
DropdownMenu.SubTrigger = DropdownMenuSubTrigger;
/** The portalled, positioned submenu panel. Same as {@link DropdownMenuSubContent}. */
DropdownMenu.SubContent = DropdownMenuSubContent;
