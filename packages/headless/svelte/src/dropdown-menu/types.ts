import type { DropdownMenuProps as CoreDropdownMenuProps, DropdownMenuVariant } from "@kimak/core";
import type {
  DropdownMenuCheckboxItemProps as SpecCheckboxItemProps,
  DropdownMenuItemProps as SpecItemProps,
  DropdownMenuRadioGroupProps as SpecRadioGroupProps,
  DropdownMenuRadioItemProps as SpecRadioItemProps,
  DropdownMenuSubEvents,
  DropdownMenuSubProps as SpecSubProps,
  DropdownMenuSubTriggerProps as SpecSubTriggerProps,
} from "@kimak/spec";
import type { Snippet } from "svelte";
import type { HTMLAnchorAttributes, HTMLAttributes, HTMLButtonAttributes } from "svelte/elements";
import type { PartProps, PortalProps, PresencePartProps } from "../types.js";

/** The link attributes an item or a trigger accepts when `as="a"` composes it onto a link. */
type LinkAttributes = Pick<HTMLAnchorAttributes, "href" | "target" | "rel" | "download">;

/**
 * Props of `DropdownMenuRoot`: the dropdown menu machine props (`open`, `modal`, `side`, …) and
 * the variant. Supports `bind:open` next to `onOpenChange`.
 */
export interface DropdownMenuRootProps extends Omit<CoreDropdownMenuProps, "parent"> {
  /**
   * What a component built on the dropdown menu changes: the anatomy its parts are emitted under
   * and the defaults of the behavior props. The parts, and the submenus under the root, read it
   * from here. It is not a machine prop.
   * @default dropdownMenuVariant
   */
  variant?: DropdownMenuVariant;
  /** The trigger, the content, and the other parts. */
  children?: Snippet;
}

/**
 * Props of `DropdownMenuTrigger`, the button that opens the menu: the native button attributes
 * (`disabled` included), and the link attributes for `as="a"`. Its default tag is `button`.
 */
export interface DropdownMenuTriggerProps
  extends
    Omit<HTMLButtonAttributes, "type">,
    LinkAttributes,
    Pick<PartProps<HTMLButtonElement>, "as" | "ref"> {}

/** Props of `DropdownMenuPortal`: what to render and where. */
export type DropdownMenuPortalProps = PortalProps;

/** Props of `DropdownMenuPositioner`, the fixed-position wrapper placed next to the trigger. */
export type DropdownMenuPositionerProps = PresencePartProps<HTMLDivElement>;

/** Props of `DropdownMenuContent`, the `role="menu"` panel inside the positioner. */
export type DropdownMenuContentProps = PresencePartProps<HTMLDivElement>;

/** Props of `DropdownMenuArrow`, the decorative pointer toward the trigger. */
export type DropdownMenuArrowProps = PartProps<HTMLDivElement>;

/**
 * Props of `DropdownMenuItem`: `disabled`, `closeOnSelect`, `textValue`, the `<div>` attributes,
 * and the link attributes for `as="a"`.
 */
export interface DropdownMenuItemProps
  extends
    SpecItemProps,
    Omit<HTMLAttributes<HTMLDivElement>, keyof SpecItemProps>,
    LinkAttributes,
    Pick<PartProps<HTMLDivElement>, "as" | "ref"> {}

/**
 * Props of `DropdownMenuCheckboxItem`: `checked`, `onCheckedChange`, `disabled`, `closeOnSelect`,
 * `textValue`, the `<div>` attributes, and the link attributes for `as="a"`. Supports
 * `bind:checked` next to `onCheckedChange`.
 */
export interface DropdownMenuCheckboxItemProps
  extends
    SpecCheckboxItemProps,
    Omit<HTMLAttributes<HTMLDivElement>, keyof SpecCheckboxItemProps>,
    LinkAttributes,
    Pick<PartProps<HTMLDivElement>, "as" | "ref"> {}

/**
 * Props of `DropdownMenuRadioGroup`: `value`, `onValueChange`, the `<div>` attributes, `as`, and
 * `ref`. Supports `bind:value` next to `onValueChange`.
 */
export interface DropdownMenuRadioGroupProps
  extends
    SpecRadioGroupProps,
    Omit<HTMLAttributes<HTMLDivElement>, keyof SpecRadioGroupProps | "defaultValue">,
    Pick<PartProps<HTMLDivElement>, "as" | "ref"> {}

/**
 * Props of `DropdownMenuRadioItem`: `value`, `disabled`, `closeOnSelect`, `textValue`, the
 * `<div>` attributes, and the link attributes for `as="a"`.
 */
export interface DropdownMenuRadioItemProps
  extends
    SpecRadioItemProps,
    Omit<HTMLAttributes<HTMLDivElement>, keyof SpecRadioItemProps | "defaultValue">,
    LinkAttributes,
    Pick<PartProps<HTMLDivElement>, "as" | "ref"> {}

/** Props of `DropdownMenuItemIndicator`, the decorative mark inside a checked item. */
export type DropdownMenuItemIndicatorProps = PresencePartProps<HTMLSpanElement>;

/** Props of `DropdownMenuGroup`, the `role="group"` wrapper of related items. */
export type DropdownMenuGroupProps = PartProps<HTMLDivElement>;

/** Props of `DropdownMenuLabel`, the visible name of a group. */
export type DropdownMenuLabelProps = PartProps<HTMLDivElement>;

/** Props of `DropdownMenuSeparator`, the line between two sets of items. */
export type DropdownMenuSeparatorProps = PartProps<HTMLDivElement>;

/** Props of `DropdownMenuShortcut`, the keyboard shortcut text of an item. */
export type DropdownMenuShortcutProps = PartProps<HTMLSpanElement>;

/**
 * Props of `DropdownMenuSub`: the machine props of a submenu (`open`, `defaultOpen`,
 * `onOpenChange`, `sideOffset`, `alignOffset`, `collisionPadding`, `loopFocus`). Supports
 * `bind:open` next to `onOpenChange`.
 */
export interface DropdownMenuSubProps extends SpecSubProps, DropdownMenuSubEvents {
  /** The sub trigger and the sub content. */
  children?: Snippet;
}

/**
 * Props of `DropdownMenuSubTrigger`: `disabled`, `textValue`, the `<div>` attributes, and the
 * link attributes for `as="a"`.
 */
export interface DropdownMenuSubTriggerProps
  extends
    SpecSubTriggerProps,
    Omit<HTMLAttributes<HTMLDivElement>, keyof SpecSubTriggerProps>,
    LinkAttributes,
    Pick<PartProps<HTMLDivElement>, "as" | "ref"> {}

/** Props of `DropdownMenuSubPositioner`, the fixed-position wrapper placed next to the sub trigger. */
export type DropdownMenuSubPositionerProps = PresencePartProps<HTMLDivElement>;

/** Props of `DropdownMenuSubContent`, the `role="menu"` panel of a submenu. */
export type DropdownMenuSubContentProps = PresencePartProps<HTMLDivElement>;
