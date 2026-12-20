<!--
  @component
  One `role="menuitemcheckbox"` item. Activating it reports the next state through
  `onCheckedChange` and keeps the menu open, unless `closeOnSelect` is set. It shows `checked`
  (`true`, `false`, or `"indeterminate"`). Supports `bind:checked` next to `onCheckedChange`; a
  plain `checked={x}` without `bind:` is one-way. Put a `ContextMenuItemIndicator` inside to show
  the mark.

  While `disabled` it does not run your `onclick`. It updates only when it gains or loses the
  highlight or when its own props change.
-->
<script lang="ts">
  import DropdownMenuCheckboxItem from "../dropdown-menu/checkbox-item.svelte";
  import { useContextMenuService } from "./context.js";
  import type { ContextMenuCheckboxItemProps } from "./types.js";

  // `children`, `as`, and `ref` stay in `props` and travel to the dropdown menu part untouched.
  // No fallback on `checked`, so `bind:checked` also works on a variable that starts undefined.
  let { checked = $bindable(), ...props }: ContextMenuCheckboxItemProps = $props();
  useContextMenuService();
</script>

<DropdownMenuCheckboxItem bind:checked {...props} />
