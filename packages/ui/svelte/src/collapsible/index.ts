import {
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
} from "@kimak/headless-svelte/collapsible";
import CollapsibleComponent from "./collapsible.svelte";

export { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger };

/**
 * A region that a trigger shows and hides: the headless root. Also carries the root
 * (`Collapsible.Root`) and the headless parts (`Collapsible.Trigger`, `Collapsible.Content`) as
 * static members, the same components as the flat exports.
 */
export const Collapsible = Object.assign(CollapsibleComponent, {
  Root: CollapsibleRoot,
  Trigger: CollapsibleTrigger,
  Content: CollapsibleContent,
});

export { useCollapsible } from "@kimak/headless-svelte/collapsible";
export type {
  CollapsibleContentProps,
  CollapsibleRootProps,
  CollapsibleTriggerProps,
} from "@kimak/headless-svelte/collapsible";
export type { CollapsibleProps } from "./collapsible.svelte";
