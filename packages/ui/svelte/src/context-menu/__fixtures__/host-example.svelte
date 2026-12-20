<script lang="ts">
  import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuTrigger,
  } from "../index.js";

  let {
    onAreaRef,
    onItemRef,
    onclick,
  }: {
    onAreaRef: (node: HTMLElement | null) => void;
    onItemRef: (node: HTMLElement | null) => void;
    onclick: () => void;
  } = $props();
</script>

<ContextMenu>
  <ContextMenuTrigger ref={onAreaRef} class="area">Canvas</ContextMenuTrigger>
  <ContextMenuContent aria-label="Actions">
    <ContextMenuItem ref={onItemRef} class="item" {onclick}>Copy</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
