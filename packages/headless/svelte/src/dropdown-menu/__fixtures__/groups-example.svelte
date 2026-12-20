<!-- Two labelled groups and a separator between them. -->
<script lang="ts">
  import {
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
  } from "../index.js";
  import Menu from "./menu.svelte";
</script>

<Menu>
  <DropdownMenuGroup>
    <DropdownMenuLabel>Edit</DropdownMenuLabel>
    <DropdownMenuItem>Copy</DropdownMenuItem>
  </DropdownMenuGroup>
  <DropdownMenuSeparator />
  <DropdownMenuGroup>
    <DropdownMenuLabel>View</DropdownMenuLabel>
    <DropdownMenuItem>Zoom</DropdownMenuItem>
  </DropdownMenuGroup>
</Menu>
