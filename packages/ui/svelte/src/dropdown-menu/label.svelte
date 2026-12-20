<!--
  @component
  The visible name of a group, or of the menu. Inside a `DropdownMenuGroup` it names the group.
  `inset` indents it so its text lines up with items that have an indicator, written as
  `data-inset`.
-->
<script lang="ts">
  import {
    DropdownMenuLabel as DropdownMenuLabelPart,
    type DropdownMenuLabelProps as DropdownMenuLabelPartProps,
  } from "@kimak/headless-svelte/dropdown-menu";
  import { dropdownMenuLabelAttrs } from "./dropdown-menu-attrs.js";

  /** Props of the sugar `DropdownMenuLabel`: the headless label props plus `inset`. */
  export interface DropdownMenuLabelProps extends DropdownMenuLabelPartProps {
    /**
     * Indents the label so its text lines up with items that have an indicator, written as
     * `data-inset`.
     * @default false
     */
    inset?: boolean;
  }

  let { children, inset, ...props }: DropdownMenuLabelProps = $props();
  const look = $derived(dropdownMenuLabelAttrs({ inset }));
</script>

<DropdownMenuLabelPart {...look} {...props}>
  {@render children?.()}
</DropdownMenuLabelPart>
