<script lang="ts">
  import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
  } from "../index.js";
</script>

<DropdownMenu>
  <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
  <DropdownMenuContent positionerProps={{ class: "wrapper" }}>
    <DropdownMenuItem>Copy</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
