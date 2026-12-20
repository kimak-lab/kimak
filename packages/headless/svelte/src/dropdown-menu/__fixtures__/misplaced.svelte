<!-- A part inside a root but outside the part it needs. -->
<script lang="ts">
  import {
    DropdownMenuItemIndicator,
    DropdownMenuRadioItem,
    DropdownMenuRoot,
    DropdownMenuSubTrigger,
  } from "../index.js";

  let { part }: { part: "sub-trigger" | "radio-item" | "item-indicator" } = $props();
</script>

<DropdownMenuRoot>
  {#if part === "sub-trigger"}
    <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
  {:else if part === "radio-item"}
    <DropdownMenuRadioItem value="a">A</DropdownMenuRadioItem>
  {:else}
    <DropdownMenuItemIndicator />
  {/if}
</DropdownMenuRoot>
