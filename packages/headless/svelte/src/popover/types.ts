import type { PopoverProps } from "@kimak/core";
import type { Snippet } from "svelte";
import type { ButtonPartProps, PartProps, PresencePartProps } from "../types.js";

/**
 * Props of `PopoverRoot`: the popover machine props. Supports `bind:open`
 * next to `onOpenChange`.
 */
export interface PopoverRootProps extends PopoverProps {
  /** The trigger and the content. */
  children?: Snippet;
}

/** Props of `PopoverTrigger`, the button that toggles the popover. */
export type PopoverTriggerProps = ButtonPartProps;

/** Props of `PopoverPositioner`, the fixed-position wrapper placed next to the trigger. */
export type PopoverPositionerProps = PresencePartProps;

/** Props of `PopoverContent`, the dialog surface inside the positioner. */
export type PopoverContentProps = PresencePartProps;

/** Props of `PopoverTitle`, which labels the content. */
export type PopoverTitleProps = PartProps;

/** Props of `PopoverDescription`, which describes the content. */
export type PopoverDescriptionProps = PartProps;

/** Props of `PopoverClose`, a button that closes the popover. */
export type PopoverCloseProps = ButtonPartProps;
