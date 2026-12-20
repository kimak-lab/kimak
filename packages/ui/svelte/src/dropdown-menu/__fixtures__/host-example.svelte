<script lang="ts">
  import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
  } from "../index.js";

  let {
    onTriggerRef,
    onItemRef,
    onclick,
  }: {
    onTriggerRef: (node: HTMLElement | null) => void;
    onItemRef: (node: HTMLElement | null) => void;
    onclick: () => void;
  } = $props();
</script>

<DropdownMenu>
  <DropdownMenuTrigger ref={onTriggerRef} class="trigger">Actions</DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem ref={onItemRef} class="item" {onclick}>Copy</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
