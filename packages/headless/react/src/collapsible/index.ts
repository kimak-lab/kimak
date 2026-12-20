import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from "./collapsible.js";

export {
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
  useCollapsible,
  type CollapsibleContentProps,
  type CollapsibleRootProps,
  type CollapsibleTriggerProps,
} from "./collapsible.js";
export { collapsibleAnatomy } from "@kimak/spec";

/**
 * The collapsible parts as one namespace: `Collapsible.Root`, `Collapsible.Trigger`,
 * `Collapsible.Content`.
 *
 * Assembled here, outside the `"use client"` module, so the members are client references
 * that Server Components can render too. The flat names (`CollapsibleTrigger`) are the same
 * components.
 */
export const Collapsible = {
  Root: CollapsibleRoot,
  Trigger: CollapsibleTrigger,
  Content: CollapsibleContent,
};
