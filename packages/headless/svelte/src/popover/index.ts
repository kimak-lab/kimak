import PopoverClose from "./close.svelte";
import PopoverContent from "./content.svelte";
import PopoverDescription from "./description.svelte";
import PopoverPositioner from "./positioner.svelte";
import PopoverRoot from "./root.svelte";
import PopoverTitle from "./title.svelte";
import PopoverTrigger from "./trigger.svelte";

export {
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverPositioner,
  PopoverRoot,
  PopoverTitle,
  PopoverTrigger,
};

/** The popover parts as one namespace: `Popover.Root`, `Popover.Trigger`, … */
export const Popover = {
  Root: PopoverRoot,
  Trigger: PopoverTrigger,
  Positioner: PopoverPositioner,
  Content: PopoverContent,
  Title: PopoverTitle,
  Description: PopoverDescription,
  Close: PopoverClose,
};

export { usePopover } from "./context.js";
export type {
  PopoverCloseProps,
  PopoverContentProps,
  PopoverDescriptionProps,
  PopoverPositionerProps,
  PopoverRootProps,
  PopoverTitleProps,
  PopoverTriggerProps,
} from "./types.js";
export { popoverAnatomy } from "@kimak/spec";
