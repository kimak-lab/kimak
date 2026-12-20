<!-- A parent that hears every request and keeps its value: a function binding whose getter never
     changes. -->
<script lang="ts">
  import { DropdownMenuCheckboxItem, DropdownMenuItemIndicator } from "../index.js";
  import Menu from "./menu.svelte";

  let { onCheckedChange }: { onCheckedChange: (checked: boolean) => void } = $props();
</script>

<Menu>
  <DropdownMenuCheckboxItem bind:checked={() => false, onCheckedChange}>
    Toolbar
    <DropdownMenuItemIndicator forceMount />
  </DropdownMenuCheckboxItem>
</Menu>
