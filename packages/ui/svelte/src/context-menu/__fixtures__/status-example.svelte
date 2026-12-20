<script lang="ts">
  import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuTrigger,
  } from "../index.js";
  import Status from "./status.svelte";
</script>

<ContextMenu modal={false}>
  <ContextMenuTrigger>Canvas</ContextMenuTrigger>
  <Status />
  <ContextMenuContent aria-label="Actions">
    <ContextMenuItem>Copy</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
