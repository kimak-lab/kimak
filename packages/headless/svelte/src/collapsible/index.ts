import CollapsibleContent from "./content.svelte";
import CollapsibleRoot from "./root.svelte";
import CollapsibleTrigger from "./trigger.svelte";

export { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger };

/**
 * The collapsible parts as one namespace: `Collapsible.Root`, `Collapsible.Trigger`,
 * `Collapsible.Content`.
 */
export const Collapsible = {
  Root: CollapsibleRoot,
  Trigger: CollapsibleTrigger,
  Content: CollapsibleContent,
};

export { useCollapsible } from "./context.js";
export type {
  CollapsibleContentProps,
  CollapsibleRootProps,
  CollapsibleTriggerProps,
} from "./types.js";
export { collapsibleAnatomy } from "@kimak/spec";
