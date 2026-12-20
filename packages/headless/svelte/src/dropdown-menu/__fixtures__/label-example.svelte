<!-- A label outside any group, and an item. -->
<script lang="ts">
  import { DropdownMenuItem, DropdownMenuLabel } from "../index.js";
  import Menu from "./menu.svelte";

  let { id }: { id?: string } = $props();
</script>

<Menu>
  <DropdownMenuLabel {id}>Account</DropdownMenuLabel>
  <DropdownMenuItem>Profile</DropdownMenuItem>
</Menu>
