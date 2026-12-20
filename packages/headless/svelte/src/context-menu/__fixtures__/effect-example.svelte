<!-- An effect of another component sends events to the menu. -->
<script lang="ts">
  import {
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuPortal,
    ContextMenuPositioner,
    ContextMenuRoot,
  } from "../index.js";
  import EffectOpener from "./effect-opener.svelte";

  let { onRun }: { onRun: () => void } = $props();
</script>

<ContextMenuRoot>
  <ContextMenuPortal>
    <ContextMenuPositioner>
      <ContextMenuContent aria-label="Actions">
        <ContextMenuItem>Copy</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenuPositioner>
  </ContextMenuPortal>
  <EffectOpener {onRun} />
</ContextMenuRoot>
