<!--
  @component
  Groups the tooltips below it, usually the whole app or one toolbar. They share their delays,
  the next tooltip opens at once while one is shown or has just closed (`skipDelay`), and only
  one is open at a time. A tooltip with its own `openDelay` or `closeDelay` keeps it. Renders no
  element. Changing a prop creates a new group, which forgets that a tooltip was just shown.

  ```svelte
  <TooltipProvider openDelay={400}>
    <Toolbar />
  </TooltipProvider>
  ```
-->
<script lang="ts">
  import { createTooltipGroup } from "@kimak/core";
  import { provideTooltipGroupContext } from "./context.js";
  import type { TooltipProviderProps } from "./types.js";

  let { openDelay, closeDelay, skipDelay, children }: TooltipProviderProps = $props();

  // A new group when an option changes, handed down as a getter so the tooltips below follow it.
  const group = $derived(createTooltipGroup({ openDelay, closeDelay, skipDelay }));
  provideTooltipGroupContext(() => group);
</script>

{@render children?.()}
