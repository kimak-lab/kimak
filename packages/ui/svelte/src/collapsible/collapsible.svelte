<!--
  @component
  A region that a trigger shows and hides: the headless root `<div>` that runs
  the machine and holds one `CollapsibleTrigger` and one `CollapsibleContent`.
  The content animates its height to and from its natural size when the
  Tailwind recipe is installed. Supports `bind:open` next to `onOpenChange`.

  `Collapsible.Root` is the same root, and `Collapsible.Trigger` and
  `Collapsible.Content` are the flat parts.

  ```svelte
  <Collapsible bind:open>
    <CollapsibleTrigger>Show details</CollapsibleTrigger>
    <CollapsibleContent>The details.</CollapsibleContent>
  </Collapsible>
  ```
-->
<script lang="ts">
  import { CollapsibleRoot, type CollapsibleRootProps } from "@kimak/headless-svelte/collapsible";

  /** Props of `Collapsible`: the headless root props. */
  export type CollapsibleProps = CollapsibleRootProps;

  let { open = $bindable(), children, ...props }: CollapsibleProps = $props();
</script>

<CollapsibleRoot bind:open {...props}>
  {@render children?.()}
</CollapsibleRoot>
