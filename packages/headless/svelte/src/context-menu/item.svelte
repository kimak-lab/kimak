<!--
  @component
  One `role="menuitem"` action of the menu. A click, Enter, or Space on it runs your `onclick` and
  closes the menu (unless `closeOnSelect` is false). Compose it onto a link with
  `as="a" href="…"`. While `disabled` it does not run your `onclick`.

  It updates only when it gains or loses the highlight or when its own props change.
-->
<script lang="ts">
  import DropdownMenuItem from "../dropdown-menu/item.svelte";
  import { useContextMenuService } from "./context.js";
  import type { ContextMenuItemProps } from "./types.js";

  // Not destructured: `children`, `as`, and `ref` travel to the dropdown menu part untouched.
  let props: ContextMenuItemProps = $props();
  useContextMenuService();
</script>

<DropdownMenuItem {...props} />
