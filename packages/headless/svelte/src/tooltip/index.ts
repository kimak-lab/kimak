import TooltipArrow from "./arrow.svelte";
import TooltipContent from "./content.svelte";
import TooltipPortal from "./portal.svelte";
import TooltipPositioner from "./positioner.svelte";
import TooltipProvider from "./provider.svelte";
import TooltipRoot from "./root.svelte";
import TooltipTrigger from "./trigger.svelte";

export {
  TooltipArrow,
  TooltipContent,
  TooltipPortal,
  TooltipPositioner,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
};

/**
 * The tooltip parts as one namespace: `Tooltip.Provider`, `Tooltip.Root`, `Tooltip.Trigger`,
 * `Tooltip.Portal`, `Tooltip.Positioner`, `Tooltip.Content`, `Tooltip.Arrow`.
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

export { useTooltip } from "./context.js";
export type {
  TooltipArrowProps,
  TooltipContentProps,
  TooltipPortalProps,
  TooltipPositionerProps,
  TooltipProviderProps,
  TooltipRootProps,
  TooltipTriggerProps,
} from "./types.js";
export { tooltipAnatomy } from "@kimak/spec";
