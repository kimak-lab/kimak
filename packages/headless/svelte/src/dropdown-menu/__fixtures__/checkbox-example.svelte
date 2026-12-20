<!-- A checkbox item bound to a variable that starts as `initial`, and another item. -->
<script lang="ts">
  import {
    DropdownMenuCheckboxItem,
    DropdownMenuItem,
    DropdownMenuItemIndicator,
  } from "../index.js";
  import Menu from "./menu.svelte";

  let {
    initial = false,
    onCheckedChange,
    disabled = false,
    closeOnSelect,
    onclick,
    forceIndicator = false,
    unset = false,
  }: {
    initial?: boolean | "indeterminate";
    onCheckedChange?: (checked: boolean) => void;
    disabled?: boolean;
    closeOnSelect?: boolean;
    onclick?: () => void;
    forceIndicator?: boolean;
    /** Starts the bound variable as `undefined`, so the item starts from its own default. */
    unset?: boolean;
  } = $props();

  // `$state` seeds from the prop once, which is what the fixture wants.
  // svelte-ignore state_referenced_locally
  let checked = $state<boolean | "indeterminate" | undefined>(unset ? undefined : initial);
</script>

<Menu>
  <DropdownMenuCheckboxItem bind:checked {onCheckedChange} {disabled} {closeOnSelect} {onclick}>
    Toolbar
    <DropdownMenuItemIndicator forceMount={forceIndicator} />
  </DropdownMenuCheckboxItem>
  <DropdownMenuItem>Other</DropdownMenuItem>
</Menu>
<output>{String(checked)}</output>
