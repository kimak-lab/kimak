<!--
  @component
  An item that toggles an on/off setting, with its check mark: the headless checkbox item with a
  `DropdownMenuItemIndicator` in front of its children. The recipe draws a check, or a dash while
  the state is `"indeterminate"`. Supports `bind:checked` next to `onCheckedChange`.
-->
<script lang="ts">
  import {
    DropdownMenuCheckboxItem as DropdownMenuCheckboxItemPart,
    DropdownMenuItemIndicator,
    type DropdownMenuCheckboxItemProps as DropdownMenuCheckboxItemPartProps,
  } from "@kimak/headless-svelte/dropdown-menu";

  /** Props of the sugar `DropdownMenuCheckboxItem`: the headless checkbox item props. */
  export type DropdownMenuCheckboxItemProps = DropdownMenuCheckboxItemPartProps;

  let { children, checked = $bindable(), ...props }: DropdownMenuCheckboxItemProps = $props();
</script>

<DropdownMenuCheckboxItemPart bind:checked {...props}>
  <DropdownMenuItemIndicator />
  {@render children?.()}
</DropdownMenuCheckboxItemPart>
