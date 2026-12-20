<script lang="ts">
  import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuTrigger,
  } from "../index.js";
</script>

<ContextMenu>
  <ContextMenuTrigger disabled>Canvas</ContextMenuTrigger>
  <ContextMenuContent aria-label="Actions">
    <ContextMenuItem>Copy</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
