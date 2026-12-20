<!--
  @component
  One action of the menu. A click, Enter, or Space on it runs your `onclick` and closes the menu.
  Compose it onto a link with `as="a" href="…"`. Put a `ContextMenuShortcut` inside to show its
  keyboard shortcut. `variant` and `inset` are look props, written as `data-variant` and
  `data-inset`; a `data-variant` attribute passed directly wins.
-->
<script lang="ts">
  import {
    ContextMenuItem as ContextMenuItemPart,
    type ContextMenuItemProps as ContextMenuItemPartProps,
  } from "@kimak/headless-svelte/context-menu";
  import { contextMenuItemAttrs, type ContextMenuItemVariant } from "./context-menu-attrs.js";

  /** Props of the sugar `ContextMenuItem`: the headless item props plus the look props. */
  export interface ContextMenuItemProps extends ContextMenuItemPartProps {
    /**
     * The look, written as `data-variant`. A `data-variant` attribute passed directly wins.
     * `destructive` is for an action that deletes something.
     * @default "default"
     */
    variant?: ContextMenuItemVariant;
    /**
     * Indents the item by the width of the indicator column of a checkbox item or a radio item,
     * written as `data-inset`.
     * @default false
     */
    inset?: boolean;
  }

  let { children, variant, inset, ...props }: ContextMenuItemProps = $props();
  const look = $derived(contextMenuItemAttrs({ variant, inset }));
</script>

<ContextMenuItemPart {...look} {...props}>
  {@render children?.()}
</ContextMenuItemPart>
