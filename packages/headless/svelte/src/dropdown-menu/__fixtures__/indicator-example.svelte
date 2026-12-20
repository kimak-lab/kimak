<!-- A checkbox item whose indicator holds a glyph, and an item that makes it indeterminate. -->
<script lang="ts">
  import {
    DropdownMenuCheckboxItem,
    DropdownMenuItem,
    DropdownMenuItemIndicator,
  } from "../index.js";
  import Menu from "./menu.svelte";

  let checked = $state<boolean | "indeterminate">(false);
</script>

<Menu>
  <DropdownMenuCheckboxItem bind:checked>
    Toolbar
    <DropdownMenuItemIndicator>✓</DropdownMenuItemIndicator>
  </DropdownMenuCheckboxItem>
  <DropdownMenuItem closeOnSelect={false} onclick={() => (checked = "indeterminate")}>
    Mixed
  </DropdownMenuItem>
</Menu>
