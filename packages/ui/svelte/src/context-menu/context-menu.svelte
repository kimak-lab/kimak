<!--
  @component
  The context menu root. Owns the machine and renders no element. Use it with
  `ContextMenuTrigger` and `ContextMenuContent`; the parts are also reachable as
  `ContextMenu.Trigger`, `ContextMenu.Content`, and so on.

  The menu opens at the pointer when the user right-clicks the trigger area, presses the context
  menu key or Shift+F10 on it, or long-presses it on a touch screen, and it replaces the
  browser's own menu there. There is no `open` to bind: `onOpenChange` reports every change.

  ```svelte
  <ContextMenu>
    <ContextMenuTrigger class="canvas">Right click here</ContextMenuTrigger>
    <ContextMenuContent aria-label="Canvas">
      <ContextMenuItem>Copy <ContextMenuShortcut>⌘C</ContextMenuShortcut></ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
  ```
-->
<script lang="ts">
  import { ContextMenuRoot, type ContextMenuRootProps } from "@kimak/headless-svelte/context-menu";

  let { children, ...props }: ContextMenuRootProps = $props();
</script>

<ContextMenuRoot {...props}>
  {@render children?.()}
</ContextMenuRoot>
