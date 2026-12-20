<!--
  @component
  An item that selects one value of its `ContextMenuRadioGroup`, with its mark: the headless
  radio item with a `ContextMenuItemIndicator` in front of its children. The recipe draws a dot.
-->
<script lang="ts">
  import {
    ContextMenuItemIndicator,
    ContextMenuRadioItem as ContextMenuRadioItemPart,
    type ContextMenuRadioItemProps as ContextMenuRadioItemPartProps,
  } from "@kimak/headless-svelte/context-menu";

  /** Props of the sugar `ContextMenuRadioItem`: the headless radio item props. */
  export type ContextMenuRadioItemProps = ContextMenuRadioItemPartProps;

  let { children, ...props }: ContextMenuRadioItemProps = $props();
</script>

<ContextMenuRadioItemPart {...props}>
  <ContextMenuItemIndicator />
  {@render children?.()}
</ContextMenuRadioItemPart>
