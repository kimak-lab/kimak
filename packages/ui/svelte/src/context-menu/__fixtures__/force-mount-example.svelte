<script lang="ts">
  import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuTrigger,
  } from "../index.js";
</script>

<ContextMenu>
  <ContextMenuTrigger>Canvas</ContextMenuTrigger>
  <ContextMenuContent forceMount aria-label="Actions">
    <ContextMenuItem>Copy</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
