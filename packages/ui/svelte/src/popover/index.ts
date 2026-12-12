import {
  PopoverClose,
  PopoverDescription,
  PopoverRoot,
  PopoverTitle,
  PopoverTrigger,
} from "@kimak/headless-svelte";
import PopoverContent from "./content.svelte";
import PopoverComponent from "./popover.svelte";

export { PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger };

/**
 * The popover root. Also carries the parts as static members (`Popover.Root`,
 * `Popover.Trigger`, `Popover.Content`, `Popover.Title`,
 * `Popover.Description`, `Popover.Close`). `Popover.Content` is the sugar
 * content (portal + positioner + content), like the flat `PopoverContent`.
 */
export const Popover = Object.assign(PopoverComponent, {
  Root: PopoverRoot,
  Trigger: PopoverTrigger,
  Content: PopoverContent,
  Title: PopoverTitle,
  Description: PopoverDescription,
  Close: PopoverClose,
});

export { usePopover } from "@kimak/headless-svelte";
export type {
  PopoverCloseProps,
  PopoverDescriptionProps,
  PopoverRootProps as PopoverProps,
  PopoverTitleProps,
  PopoverTriggerProps,
} from "@kimak/headless-svelte";
export type { PopoverContentProps } from "./content.svelte";
export { popoverContentAttrs } from "./popover-attrs.js";
