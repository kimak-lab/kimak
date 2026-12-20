<!--
  @component
  One `role="menuitemradio"` item of a `ContextMenuRadioGroup`. It is checked while the group's
  value equals its own `value`, and keeps the menu open when activated unless `closeOnSelect` is
  set. Put a `ContextMenuItemIndicator` inside to show the mark.

  While `disabled` it does not run your `onclick`. It updates only when it gains or loses the
  highlight, when the group's value changes, or when its own props change.
-->
<script lang="ts">
  import DropdownMenuRadioItem from "../dropdown-menu/radio-item.svelte";
  import { requireContextMenuRadioGroup, useContextMenuService } from "./context.js";
  import type { ContextMenuRadioItemProps } from "./types.js";

  // Not destructured: `children`, `value`, `as`, and `ref` travel to the dropdown menu part untouched.
  let props: ContextMenuRadioItemProps = $props();
  useContextMenuService();
  requireContextMenuRadioGroup();
</script>

<DropdownMenuRadioItem {...props} />
