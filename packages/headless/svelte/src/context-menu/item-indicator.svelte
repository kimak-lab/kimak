<!--
  @component
  The decorative `<span aria-hidden>` mark of a checkbox item or a radio item. Mounted while the
  item is checked or indeterminate, with `forceMount`, and until its exit animation finishes when
  it leaves. Its `data-state` follows the item's. Put your icon inside, or leave it empty for the
  Tailwind recipe to draw the mark.
-->
<script lang="ts">
  import DropdownMenuItemIndicator from "../dropdown-menu/item-indicator.svelte";
  import { requireContextMenuItem, useContextMenuService } from "./context.js";
  import type { ContextMenuItemIndicatorProps } from "./types.js";

  // Not destructured: `children`, `as`, and `forceMount` travel to the dropdown menu part untouched.
  let props: ContextMenuItemIndicatorProps = $props();
  useContextMenuService();
  requireContextMenuItem();
</script>

<DropdownMenuItemIndicator {...props} />
