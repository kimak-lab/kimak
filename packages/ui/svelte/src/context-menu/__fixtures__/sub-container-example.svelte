<script lang="ts">
  import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuSub,
    ContextMenuSubContent,
    ContextMenuSubTrigger,
    ContextMenuTrigger,
  } from "../index.js";

  let { container }: { container: HTMLElement } = $props();
</script>

<ContextMenu>
  <ContextMenuTrigger>Canvas</ContextMenuTrigger>
  <!-- The same container as the menu: a modal menu makes other nodes of the body inert. -->
  <ContextMenuContent aria-label="Actions" {container}>
    <ContextMenuSub defaultOpen>
      <ContextMenuSubTrigger>More</ContextMenuSubTrigger>
      <ContextMenuSubContent {container}>
        <ContextMenuItem>Print</ContextMenuItem>
      </ContextMenuSubContent>
    </ContextMenuSub>
  </ContextMenuContent>
</ContextMenu>
