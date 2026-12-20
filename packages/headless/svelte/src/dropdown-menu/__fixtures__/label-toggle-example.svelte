<!-- A group whose label can leave, and an item that makes it leave. -->
<script lang="ts">
  import { DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel } from "../index.js";
  import Menu from "./menu.svelte";

  let { initiallyShown = true }: { initiallyShown?: boolean } = $props();
  // svelte-ignore state_referenced_locally
  let shown = $state(initiallyShown);
</script>

<Menu>
  <DropdownMenuGroup>
    {#if shown}
      <DropdownMenuLabel>Edit</DropdownMenuLabel>
    {/if}
    <DropdownMenuItem closeOnSelect={false} onclick={() => (shown = false)}>
      Hide label
    </DropdownMenuItem>
  </DropdownMenuGroup>
</Menu>
