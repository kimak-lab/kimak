<!--
  @component
  The tooltip root. Owns the open state and renders no element. Supports `bind:open` next to
  `onOpenChange`. Use it with `TooltipTrigger` and `TooltipContent`; the parts are also
  reachable as `Tooltip.Trigger`, `Tooltip.Content`. Put the tooltips of an app or a toolbar
  inside one `TooltipProvider` to share their delays.

  A tooltip describes its trigger, it does not name it: an icon-only trigger still needs an
  `aria-label`.

  ```svelte
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger aria-label="Save"><SaveIcon /></TooltipTrigger>
      <TooltipContent>Save the document</TooltipContent>
    </Tooltip>
  </TooltipProvider>
  ```
-->
<script lang="ts">
  import { TooltipRoot, type TooltipRootProps } from "@kimak/headless-svelte";

  let { open = $bindable(), children, ...props }: TooltipRootProps = $props();
</script>

<TooltipRoot bind:open {...props}>
  {@render children?.()}
</TooltipRoot>
