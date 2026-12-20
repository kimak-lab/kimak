<!-- A menu whose open state, anchor point, and highlight are read through `useContextMenu`. -->
<script lang="ts">
  import {
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuPortal,
    ContextMenuPositioner,
    ContextMenuRoot,
    ContextMenuTrigger,
  } from "../index.js";
  import Status from "./status.svelte";
</script>

<ContextMenuRoot>
  <ContextMenuTrigger>Area</ContextMenuTrigger>
  <Status />
  <ContextMenuPortal>
    <ContextMenuPositioner>
      <ContextMenuContent aria-label="Actions">
        <ContextMenuItem>Copy</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenuPositioner>
  </ContextMenuPortal>
</ContextMenuRoot>
