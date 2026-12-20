<!--
  @component
  One action of the menu. A click, Enter, or Space on it runs your `onclick` and closes the menu.
  Compose it onto a link with `as="a" href="…"`. Put a `DropdownMenuShortcut` inside to show its
  keyboard shortcut. `variant` and `inset` are look props, written as `data-variant` and
  `data-inset`; a `data-variant` attribute passed directly wins.
-->
<script lang="ts">
  import {
    DropdownMenuItem as DropdownMenuItemPart,
    type DropdownMenuItemProps as DropdownMenuItemPartProps,
  } from "@kimak/headless-svelte/dropdown-menu";
  import { dropdownMenuItemAttrs, type DropdownMenuItemVariant } from "./dropdown-menu-attrs.js";

  /** Props of the sugar `DropdownMenuItem`: the headless item props plus the look props. */
  export interface DropdownMenuItemProps extends DropdownMenuItemPartProps {
    /**
     * The look, written as `data-variant`. A `data-variant` attribute passed directly wins.
     * `destructive` is for an action that deletes something.
     * @default "default"
     */
    variant?: DropdownMenuItemVariant;
    /**
     * Indents the item by the width of the indicator column of a checkbox item or a radio item,
     * written as `data-inset`.
     * @default false
     */
    inset?: boolean;
  }

  let { children, variant, inset, ...props }: DropdownMenuItemProps = $props();
  const look = $derived(dropdownMenuItemAttrs({ variant, inset }));
</script>

<DropdownMenuItemPart {...look} {...props}>
  {@render children?.()}
</DropdownMenuItemPart>
