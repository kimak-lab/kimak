<!--
  @component
  The item that opens a submenu. The recipe draws a chevron at its end that points toward the
  submenu, also in right-to-left text. `inset` indents it so its text lines up with items that
  have an indicator, written as `data-inset`.
-->
<script lang="ts">
  import {
    DropdownMenuSubTrigger as DropdownMenuSubTriggerPart,
    type DropdownMenuSubTriggerProps as DropdownMenuSubTriggerPartProps,
  } from "@kimak/headless-svelte/dropdown-menu";
  import { dropdownMenuSubTriggerAttrs } from "./dropdown-menu-attrs.js";

  /** Props of the sugar `DropdownMenuSubTrigger`: the headless sub trigger props plus `inset`. */
  export interface DropdownMenuSubTriggerProps extends DropdownMenuSubTriggerPartProps {
    /**
     * Indents the sub trigger so its text lines up with items that have an indicator, written as
     * `data-inset`.
     * @default false
     */
    inset?: boolean;
  }

  let { children, inset, ...props }: DropdownMenuSubTriggerProps = $props();
  const look = $derived(dropdownMenuSubTriggerAttrs({ inset }));
</script>

<DropdownMenuSubTriggerPart {...look} {...props}>
  {@render children?.()}
</DropdownMenuSubTriggerPart>
