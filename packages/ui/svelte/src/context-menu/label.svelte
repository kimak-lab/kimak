<!--
  @component
  The visible name of a group, or of the menu. Inside a `ContextMenuGroup` it names the group.
  `inset` indents it so its text lines up with items that have an indicator, written as
  `data-inset`.
-->
<script lang="ts">
  import {
    ContextMenuLabel as ContextMenuLabelPart,
    type ContextMenuLabelProps as ContextMenuLabelPartProps,
  } from "@kimak/headless-svelte/context-menu";
  import { contextMenuLabelAttrs } from "./context-menu-attrs.js";

  /** Props of the sugar `ContextMenuLabel`: the headless label props plus `inset`. */
  export interface ContextMenuLabelProps extends ContextMenuLabelPartProps {
    /**
     * Indents the label so its text lines up with items that have an indicator, written as
     * `data-inset`.
     * @default false
     */
    inset?: boolean;
  }

  let { children, inset, ...props }: ContextMenuLabelProps = $props();
  const look = $derived(contextMenuLabelAttrs({ inset }));
</script>

<ContextMenuLabelPart {...look} {...props}>
  {@render children?.()}
</ContextMenuLabelPart>
