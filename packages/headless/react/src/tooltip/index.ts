import {
  TooltipArrow,
  TooltipContent,
  TooltipPortal,
  TooltipPositioner,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from "./tooltip.js";

export {
  TooltipArrow,
  TooltipContent,
  TooltipPortal,
  TooltipPositioner,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
  useTooltip,
  type TooltipArrowProps,
  type TooltipContentProps,
  type TooltipPortalProps,
  type TooltipPositionerProps,
  type TooltipProviderProps,
  type TooltipRootProps,
  type TooltipTriggerProps,
} from "./tooltip.js";
export { tooltipAnatomy } from "@kimak/spec";

/**
 * The tooltip parts as one namespace: `Tooltip.Provider`, `Tooltip.Root`, `Tooltip.Trigger`,
 * `Tooltip.Portal`, `Tooltip.Positioner`, `Tooltip.Content`, `Tooltip.Arrow`.
 *
 * Assembled here, outside the `"use client"` module, so the members are client references
 * that Server Components can render too. The flat names (`TooltipTrigger`) are the same
 * components.
 */
export const Tooltip = {
  Provider: TooltipProvider,
  Root: TooltipRoot,
  Trigger: TooltipTrigger,
  Portal: TooltipPortal,
  Positioner: TooltipPositioner,
  Content: TooltipContent,
  Arrow: TooltipArrow,
};
