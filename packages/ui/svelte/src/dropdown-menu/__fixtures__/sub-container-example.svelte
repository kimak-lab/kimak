<script lang="ts">
  import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
  } from "../index.js";

  let { container }: { container: HTMLElement } = $props();
</script>

<DropdownMenu defaultOpen>
  <!-- The same container as the menu: a modal menu makes other nodes of the body inert. -->
  <DropdownMenuContent aria-label="Actions" {container}>
    <DropdownMenuSub defaultOpen>
      <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
      <DropdownMenuSubContent {container}>
        <DropdownMenuItem>Print</DropdownMenuItem>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  </DropdownMenuContent>
</DropdownMenu>
