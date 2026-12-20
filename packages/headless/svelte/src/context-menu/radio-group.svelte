<!--
  @component
  The `role="group"` `<div>` around radio items. The radio item whose `value` equals the group's
  `value` is checked, and activating another one reports its value through `onValueChange`.
  Supports `bind:value` next to `onValueChange`; a plain `value={x}` without `bind:` is one-way.
  Name the group with a `ContextMenuLabel` inside a `ContextMenuGroup`, or with `aria-label`.
-->
<script lang="ts">
  import DropdownMenuRadioGroup from "../dropdown-menu/radio-group.svelte";
  import { useContextMenuService } from "./context.js";
  import type { ContextMenuRadioGroupProps } from "./types.js";

  // `children`, `as`, and `ref` stay in `props` and travel to the dropdown menu part untouched.
  // No fallback on `value`, so `bind:value` also works on a variable that starts undefined.
  let { value = $bindable(), ...props }: ContextMenuRadioGroupProps = $props();
  useContextMenuService();
</script>

<DropdownMenuRadioGroup bind:value {...props} />
