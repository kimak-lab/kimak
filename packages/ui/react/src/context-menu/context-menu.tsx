"use client";

import { mergeProps } from "@kimak/headless-react";
import {
  ContextMenuCheckboxItem as ContextMenuCheckboxItemPart,
  ContextMenuContent as ContextMenuContentPart,
  ContextMenuGroup,
  ContextMenuItem as ContextMenuItemPart,
  ContextMenuItemIndicator,
  ContextMenuLabel as ContextMenuLabelPart,
  ContextMenuPortal,
  ContextMenuPositioner,
  ContextMenuRadioGroup,
  ContextMenuRadioItem as ContextMenuRadioItemPart,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent as ContextMenuSubContentPart,
  ContextMenuSubPositioner,
  ContextMenuSubTrigger as ContextMenuSubTriggerPart,
  ContextMenuTrigger,
  type ContextMenuCheckboxItemProps as ContextMenuCheckboxItemPartProps,
  type ContextMenuContentProps as ContextMenuContentPartProps,
  type ContextMenuItemProps as ContextMenuItemPartProps,
  type ContextMenuLabelProps as ContextMenuLabelPartProps,
  type ContextMenuPositionerProps,
  type ContextMenuRadioItemProps as ContextMenuRadioItemPartProps,
  type ContextMenuRootProps,
  type ContextMenuSubContentProps as ContextMenuSubContentPartProps,
  type ContextMenuSubPositionerProps,
  type ContextMenuSubTriggerProps as ContextMenuSubTriggerPartProps,
} from "@kimak/headless-react/context-menu";
import {
  contextMenuItemAttrs,
  contextMenuLabelAttrs,
  contextMenuSubTriggerAttrs,
  type ContextMenuItemVariant,
} from "./context-menu-attrs.js";

/** Props of {@link ContextMenu}: the context menu machine props (`modal`, `onOpenChange`, …) and the parts. */
export type ContextMenuProps = ContextMenuRootProps;

/**
 * The context menu root: runs the machine and provides it to `ContextMenuTrigger`,
 * `ContextMenuContent`, and the other parts. Renders no DOM.
 *
 * The parts are also available as static members (`ContextMenu.Trigger`, `ContextMenu.Content`,
 * …) for client components. From a Server Component use the flat names.
 *
 * @example
 * ```tsx
 * <ContextMenu>
 *   <ContextMenuTrigger className="canvas">Right click here</ContextMenuTrigger>
 *   <ContextMenuContent aria-label="Canvas">
 *     <ContextMenuItem>Copy <ContextMenuShortcut>⌘C</ContextMenuShortcut></ContextMenuItem>
 *     <ContextMenuSeparator />
 *     <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
 *   </ContextMenuContent>
 * </ContextMenu>
 * ```
 */
export function ContextMenu(props: ContextMenuProps) {
  return <ContextMenuRoot {...props} />;
}

/** Props of {@link ContextMenuContent}: the headless content props plus the bundled parts' options. */
export interface ContextMenuContentProps extends ContextMenuContentPartProps {
  /**
   * The portal target.
   *
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Props forwarded to the positioner `<div>` that wraps the content. */
  positionerProps?: Omit<ContextMenuPositionerProps, "forceMount">;
}

/**
 * The menu panel with its plumbing: a portal, the positioner, and the `role="menu"` content in
 * one part. Props other than the ones listed go to the content. The content has no trigger to
 * be labelled by, so pass an `aria-label`.
 */
export function ContextMenuContent({
  container,
  positionerProps,
  forceMount,
  ...props
}: ContextMenuContentProps) {
  return (
    <ContextMenuPortal container={container}>
      <ContextMenuPositioner forceMount={forceMount} {...positionerProps}>
        <ContextMenuContentPart forceMount={forceMount} {...props} />
      </ContextMenuPositioner>
    </ContextMenuPortal>
  );
}

/** Props of {@link ContextMenuItem}: the headless item props plus the look props. */
export interface ContextMenuItemProps extends ContextMenuItemPartProps {
  /**
   * The look, written as `data-variant`. A `data-variant` attribute passed directly wins.
   * `destructive` is for an action that deletes something.
   *
   * @default "default"
   */
  variant?: ContextMenuItemVariant;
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
 * menu. Render it as a link with `render={<a href="…" />}`. Put a `ContextMenuShortcut` inside
 * to show its keyboard shortcut.
 */
export function ContextMenuItem({ variant, inset, ...props }: ContextMenuItemProps) {
  return <ContextMenuItemPart {...mergeProps(contextMenuItemAttrs({ variant, inset }), props)} />;
}

/** Props of {@link ContextMenuCheckboxItem}: the headless checkbox item props. */
export type ContextMenuCheckboxItemProps = ContextMenuCheckboxItemPartProps;

/**
 * An item that toggles an on/off setting, with its check mark: the headless checkbox item with a
 * `ContextMenuItemIndicator` in front of its children. The recipe draws a check, or a dash while
 * the state is `"indeterminate"`. The parent owns the state: pass `checked` and
 * `onCheckedChange`.
 */
export function ContextMenuCheckboxItem({ children, ...props }: ContextMenuCheckboxItemProps) {
  return (
    <ContextMenuCheckboxItemPart {...props}>
      <ContextMenuItemIndicator />
      {children}
    </ContextMenuCheckboxItemPart>
  );
}

/** Props of {@link ContextMenuRadioItem}: the headless radio item props. */
export type ContextMenuRadioItemProps = ContextMenuRadioItemPartProps;

/**
 * An item that selects one value of its `ContextMenuRadioGroup`, with its mark: the headless
 * radio item with a `ContextMenuItemIndicator` in front of its children. The recipe draws a dot.
 */
export function ContextMenuRadioItem({ children, ...props }: ContextMenuRadioItemProps) {
  return (
    <ContextMenuRadioItemPart {...props}>
      <ContextMenuItemIndicator />
      {children}
    </ContextMenuRadioItemPart>
  );
}

/** Props of {@link ContextMenuLabel}: the headless label props plus `inset`. */
export interface ContextMenuLabelProps extends ContextMenuLabelPartProps {
  /**
   * Indents the label so its text lines up with items that have an indicator, written as
   * `data-inset`.
   *
   * @default false
   */
  inset?: boolean;
}

/** The visible name of a group, or of the menu. Inside a `ContextMenuGroup` it names the group. */
export function ContextMenuLabel({ inset, ...props }: ContextMenuLabelProps) {
  return <ContextMenuLabelPart {...mergeProps(contextMenuLabelAttrs({ inset }), props)} />;
}

/** Props of {@link ContextMenuSubTrigger}: the headless sub trigger props plus `inset`. */
export interface ContextMenuSubTriggerProps extends ContextMenuSubTriggerPartProps {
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
export function ContextMenuSubTrigger({ inset, ...props }: ContextMenuSubTriggerProps) {
  return (
    <ContextMenuSubTriggerPart {...mergeProps(contextMenuSubTriggerAttrs({ inset }), props)} />
  );
}

/** Props of {@link ContextMenuSubContent}: the headless sub content props plus the bundled parts' options. */
export interface ContextMenuSubContentProps extends ContextMenuSubContentPartProps {
  /**
   * The portal target.
   *
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Props forwarded to the sub positioner `<div>` that wraps the content. */
  positionerProps?: Omit<ContextMenuSubPositionerProps, "forceMount">;
}

/**
 * The submenu panel with its plumbing: a portal, the sub positioner, and the `role="menu"` sub
 * content in one part. Props other than the ones listed go to the sub content.
 */
export function ContextMenuSubContent({
  container,
  positionerProps,
  forceMount,
  ...props
}: ContextMenuSubContentProps) {
  return (
    <ContextMenuPortal container={container}>
      <ContextMenuSubPositioner forceMount={forceMount} {...positionerProps}>
        <ContextMenuSubContentPart forceMount={forceMount} {...props} />
      </ContextMenuSubPositioner>
    </ContextMenuPortal>
  );
}

/** The headless root. Same as {@link ContextMenu} itself. */
ContextMenu.Root = ContextMenuRoot;
/** The area the menu opens from. Same as `ContextMenuTrigger`. */
ContextMenu.Trigger = ContextMenuTrigger;
/** The portalled, positioned menu panel. Same as {@link ContextMenuContent}. */
ContextMenu.Content = ContextMenuContent;
/** A group of items. Same as `ContextMenuGroup`. */
ContextMenu.Group = ContextMenuGroup;
/** The name of a group. Same as {@link ContextMenuLabel}. */
ContextMenu.Label = ContextMenuLabel;
/** An action. Same as {@link ContextMenuItem}. */
ContextMenu.Item = ContextMenuItem;
/** An on/off item with its check mark. Same as {@link ContextMenuCheckboxItem}. */
ContextMenu.CheckboxItem = ContextMenuCheckboxItem;
/** The group of radio items. Same as `ContextMenuRadioGroup`. */
ContextMenu.RadioGroup = ContextMenuRadioGroup;
/** A radio item with its mark. Same as {@link ContextMenuRadioItem}. */
ContextMenu.RadioItem = ContextMenuRadioItem;
/** The line between two sets of items. Same as `ContextMenuSeparator`. */
ContextMenu.Separator = ContextMenuSeparator;
/** The keyboard shortcut text of an item. Same as `ContextMenuShortcut`. */
ContextMenu.Shortcut = ContextMenuShortcut;
/** The root of a submenu. Same as `ContextMenuSub`. */
ContextMenu.Sub = ContextMenuSub;
/** The item that opens a submenu. Same as {@link ContextMenuSubTrigger}. */
ContextMenu.SubTrigger = ContextMenuSubTrigger;
/** The portalled, positioned submenu panel. Same as {@link ContextMenuSubContent}. */
ContextMenu.SubContent = ContextMenuSubContent;
