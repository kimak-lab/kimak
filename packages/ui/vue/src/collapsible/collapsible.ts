import {
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
} from "@kimak/headless-vue/collapsible";

export type { CollapsibleRootProps as CollapsibleProps } from "@kimak/headless-vue/collapsible";

/**
 * A region that a trigger shows and hides: the root `<div>` that runs the machine and holds one
 * `CollapsibleTrigger` and one `CollapsibleContent`. The content animates its height to and from
 * its natural size when the Tailwind recipe is installed. Supports `v-model:open`.
 *
 * A copy of the headless `CollapsibleRoot`, so the static members below do not leak onto the
 * headless component. The flat parts (`CollapsibleTrigger`, `CollapsibleContent`) are the primary
 * API; `Collapsible.Trigger` and `Collapsible.Content` are the same components.
 *
 * @example
 * ```vue
 * <Collapsible v-model:open="open">
 *   <CollapsibleTrigger>Show details</CollapsibleTrigger>
 *   <CollapsibleContent>The details.</CollapsibleContent>
 * </Collapsible>
 * ```
 */
export const Collapsible = Object.assign(
  { ...CollapsibleRoot, name: "KimakCollapsible" } as typeof CollapsibleRoot,
  {
    /** The headless root. Same as `CollapsibleRoot`. */
    Root: CollapsibleRoot,
    /** The button that toggles the content. Same as `CollapsibleTrigger`. */
    Trigger: CollapsibleTrigger,
    /** The content that is shown while open. Same as `CollapsibleContent`. */
    Content: CollapsibleContent,
  },
);

export { CollapsibleContent, CollapsibleTrigger };
