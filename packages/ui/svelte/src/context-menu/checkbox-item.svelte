<!--
  @component
  An item that toggles an on/off setting, with its check mark: the headless checkbox item with a
  `ContextMenuItemIndicator` in front of its children. The recipe draws a check, or a dash while
  the state is `"indeterminate"`. Supports `bind:checked` next to `onCheckedChange`.
-->
<script lang="ts">
  import {
    ContextMenuCheckboxItem as ContextMenuCheckboxItemPart,
    ContextMenuItemIndicator,
    type ContextMenuCheckboxItemProps as ContextMenuCheckboxItemPartProps,
  } from "@kimak/headless-svelte/context-menu";

  /** Props of the sugar `ContextMenuCheckboxItem`: the headless checkbox item props. */
  export type ContextMenuCheckboxItemProps = ContextMenuCheckboxItemPartProps;

  let { children, checked = $bindable(), ...props }: ContextMenuCheckboxItemProps = $props();
</script>

<ContextMenuCheckboxItemPart bind:checked {...props}>
  <ContextMenuItemIndicator />
  {@render children?.()}
</ContextMenuCheckboxItemPart>
