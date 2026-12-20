<!-- A menu that a button inside the root opens at a point, through `useContextMenu`. -->
<script lang="ts">
  import {
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuPortal,
    ContextMenuPositioner,
    ContextMenuRoot,
  } from "../index.js";
  import Opener from "./opener.svelte";
</script>

<ContextMenuRoot>
  <Opener />
  <ContextMenuPortal>
    <ContextMenuPositioner>
      <ContextMenuContent aria-label="Actions">
        <ContextMenuItem>Copy</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenuPositioner>
  </ContextMenuPortal>
</ContextMenuRoot>
