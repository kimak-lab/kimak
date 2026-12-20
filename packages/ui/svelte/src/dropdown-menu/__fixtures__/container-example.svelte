<script lang="ts">
  import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
  } from "../index.js";

  let { container }: { container: HTMLElement } = $props();
</script>

<DropdownMenu>
  <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
  <DropdownMenuContent {container}>
    <DropdownMenuItem>Copy</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
