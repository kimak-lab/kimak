<!--
  @component
  The item that opens a submenu. The recipe draws a chevron at its end that points toward the
  submenu, also in right-to-left text. `inset` indents it so its text lines up with items that
  have an indicator, written as `data-inset`.
-->
<script lang="ts">
  import {
    ContextMenuSubTrigger as ContextMenuSubTriggerPart,
    type ContextMenuSubTriggerProps as ContextMenuSubTriggerPartProps,
  } from "@kimak/headless-svelte/context-menu";
  import { contextMenuSubTriggerAttrs } from "./context-menu-attrs.js";

  /** Props of the sugar `ContextMenuSubTrigger`: the headless sub trigger props plus `inset`. */
  export interface ContextMenuSubTriggerProps extends ContextMenuSubTriggerPartProps {
    /**
     * Indents the sub trigger so its text lines up with items that have an indicator, written as
     * `data-inset`.
     * @default false
     */
    inset?: boolean;
  }

  let { children, inset, ...props }: ContextMenuSubTriggerProps = $props();
  const look = $derived(contextMenuSubTriggerAttrs({ inset }));
</script>

<ContextMenuSubTriggerPart {...look} {...props}>
  {@render children?.()}
</ContextMenuSubTriggerPart>
