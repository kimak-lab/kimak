<script lang="ts">
  import {
    ContextMenu,
    ContextMenuCheckboxItem,
    ContextMenuContent,
    ContextMenuTrigger,
  } from "../index.js";

  let { checked = false }: { checked?: boolean | "indeterminate" } = $props();
</script>

<ContextMenu>
  <ContextMenuTrigger>Canvas</ContextMenuTrigger>
  <ContextMenuContent aria-label="View">
    <ContextMenuCheckboxItem {checked}>Toolbar</ContextMenuCheckboxItem>
  </ContextMenuContent>
</ContextMenu>
