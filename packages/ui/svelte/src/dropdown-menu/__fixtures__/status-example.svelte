<script lang="ts">
  import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
  } from "../index.js";
  import Status from "./status.svelte";
</script>

<DropdownMenu modal={false}>
  <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
  <Status />
  <DropdownMenuContent>
    <DropdownMenuItem>Copy</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
