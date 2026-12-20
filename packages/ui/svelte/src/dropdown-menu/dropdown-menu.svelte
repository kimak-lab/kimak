<!--
  @component
  The dropdown menu root. Owns the open state and renders no element. Supports `bind:open` next
  to `onOpenChange`. Use it with `DropdownMenuTrigger` and `DropdownMenuContent`; the parts are
  also reachable as `DropdownMenu.Trigger`, `DropdownMenu.Content`, and so on.

  ```svelte
  <DropdownMenu>
    <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuLabel>Edit</DropdownMenuLabel>
      <DropdownMenuItem>Copy <DropdownMenuShortcut>⌘C</DropdownMenuShortcut></DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
  ```
-->
<script lang="ts">
  import {
    DropdownMenuRoot,
    type DropdownMenuRootProps,
  } from "@kimak/headless-svelte/dropdown-menu";

  let { open = $bindable(), children, ...props }: DropdownMenuRootProps = $props();
</script>

<DropdownMenuRoot bind:open {...props}>
  {@render children?.()}
</DropdownMenuRoot>
