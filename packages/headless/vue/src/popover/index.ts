import {
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverPositioner,
  PopoverRoot,
  PopoverTitle,
  PopoverTrigger,
} from "./popover.js";

export {
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverPositioner,
  PopoverRoot,
  PopoverTitle,
  PopoverTrigger,
  usePopover,
  type PopoverCloseProps,
  type PopoverContentProps,
  type PopoverDescriptionProps,
  type PopoverPositionerProps,
  type PopoverRootProps,
  type PopoverTitleProps,
  type PopoverTriggerProps,
} from "./popover.js";
export { popoverAnatomy } from "@kimak/spec";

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
