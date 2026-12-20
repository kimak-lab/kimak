<!-- A context menu around `children`: an area, and a menu that holds them. -->
<script lang="ts">
  import type { Snippet } from "svelte";
  import {
    ContextMenuContent,
    ContextMenuPortal,
    ContextMenuPositioner,
    ContextMenuRoot,
    ContextMenuTrigger,
    type ContextMenuRootProps,
  } from "../index.js";

  let {
    children,
    label = "View",
    ...rootProps
  }: Omit<ContextMenuRootProps, "children"> & { children: Snippet; label?: string } = $props();
</script>

<ContextMenuRoot {...rootProps}>
  <ContextMenuTrigger>Canvas</ContextMenuTrigger>
  <ContextMenuPortal>
    <ContextMenuPositioner>
      <ContextMenuContent aria-label={label}>
        {@render children()}
      </ContextMenuContent>
    </ContextMenuPositioner>
  </ContextMenuPortal>
</ContextMenuRoot>
