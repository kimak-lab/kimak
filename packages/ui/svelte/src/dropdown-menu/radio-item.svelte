<!--
  @component
  An item that selects one value of its `DropdownMenuRadioGroup`, with its mark: the headless
  radio item with a `DropdownMenuItemIndicator` in front of its children. The recipe draws a dot.
-->
<script lang="ts">
  import {
    DropdownMenuItemIndicator,
    DropdownMenuRadioItem as DropdownMenuRadioItemPart,
    type DropdownMenuRadioItemProps as DropdownMenuRadioItemPartProps,
  } from "@kimak/headless-svelte/dropdown-menu";

  /** Props of the sugar `DropdownMenuRadioItem`: the headless radio item props. */
  export type DropdownMenuRadioItemProps = DropdownMenuRadioItemPartProps;

  let { children, ...props }: DropdownMenuRadioItemProps = $props();
</script>

<DropdownMenuRadioItemPart {...props}>
  <DropdownMenuItemIndicator />
  {@render children?.()}
</DropdownMenuRadioItemPart>
