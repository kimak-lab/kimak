import { TooltipProvider, TooltipRoot, TooltipTrigger } from "@kimak/headless-svelte";
import TooltipContent from "./content.svelte";
import TooltipComponent from "./tooltip.svelte";

export { TooltipContent, TooltipProvider, TooltipTrigger };

/**
 * The tooltip root. Also carries the parts as static members (`Tooltip.Root`, `Tooltip.Provider`,
 * `Tooltip.Trigger`, `Tooltip.Content`). `Tooltip.Content` is the sugar content (portal +
 * positioner + content + arrow), like the flat `TooltipContent`.
 */
export const Tooltip = Object.assign(TooltipComponent, {
  Root: TooltipRoot,
  Provider: TooltipProvider,
  Trigger: TooltipTrigger,
  Content: TooltipContent,
});

export { useTooltip } from "@kimak/headless-svelte";
export type {
  TooltipProviderProps,
  TooltipRootProps as TooltipProps,
  TooltipTriggerProps,
} from "@kimak/headless-svelte";
export type { TooltipContentProps } from "./content.svelte";
