<!-- An open menu around `children`, with a trigger. Page content is hidden while it is modal. -->
<script lang="ts">
  import type { Snippet } from "svelte";
  import {
    DropdownMenuContent,
    DropdownMenuPortal,
    DropdownMenuPositioner,
    DropdownMenuRoot,
    DropdownMenuTrigger,
    type DropdownMenuRootProps,
  } from "../index.js";

  let {
    children,
    open = $bindable(),
    ...props
  }: Omit<DropdownMenuRootProps, "children"> & { children: Snippet } = $props();
</script>

<DropdownMenuRoot defaultOpen bind:open {...props}>
  <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
  <DropdownMenuPortal>
    <DropdownMenuPositioner>
      <DropdownMenuContent>{@render children()}</DropdownMenuContent>
    </DropdownMenuPositioner>
  </DropdownMenuPortal>
</DropdownMenuRoot>
