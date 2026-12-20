<!--
  @component
  The root of a submenu. It renders no element: it creates the machine of the submenu, linked to
  the menu around it, and provides it to the parts inside as their menu. Put a
  `ContextMenuSubTrigger` and a `ContextMenuSubContent` inside, in a menu content or in another
  submenu's content. Supports `bind:open` next to `onOpenChange`.

  The submenu takes the `dir` and the variant of the menu around it; its `modal`,
  `closeOnEscape`, and `closeOnInteractOutside` are the root's.

  ```svelte
  <ContextMenuSub>
    <ContextMenuSubTrigger>More</ContextMenuSubTrigger>
    <ContextMenuPortal>
      <ContextMenuSubPositioner>
        <ContextMenuSubContent>…</ContextMenuSubContent>
      </ContextMenuSubPositioner>
    </ContextMenuPortal>
  </ContextMenuSub>
  ```
-->
<script lang="ts">
  import DropdownMenuSub from "../dropdown-menu/sub.svelte";
  import { useContextMenuService } from "./context.js";
  import type { ContextMenuSubProps } from "./types.js";

  // No fallback on `open`, so `bind:open` also works on a variable that starts undefined.
  let { open = $bindable(), children, ...props }: ContextMenuSubProps = $props();
  useContextMenuService();
</script>

<DropdownMenuSub bind:open {...props}>
  {@render children?.()}
</DropdownMenuSub>
