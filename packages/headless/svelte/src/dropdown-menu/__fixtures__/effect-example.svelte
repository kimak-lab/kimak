<!-- An effect of another component sends events to the menu. -->
<script lang="ts">
  import {
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuPortal,
    DropdownMenuPositioner,
    DropdownMenuRoot,
    DropdownMenuTrigger,
  } from "../index.js";
  import Opener from "./opener.svelte";

  let { onRun }: { onRun: () => void } = $props();
</script>

<DropdownMenuRoot>
  <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
  <DropdownMenuPortal>
    <DropdownMenuPositioner>
      <DropdownMenuContent>
        <DropdownMenuItem>Copy</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPositioner>
  </DropdownMenuPortal>
  <Opener {onRun} />
</DropdownMenuRoot>
