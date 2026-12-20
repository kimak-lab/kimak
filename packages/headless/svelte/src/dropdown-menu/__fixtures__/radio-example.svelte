<!-- Three sizes in a radio group bound to a variable that starts as `initial` (the last one
     disabled), and a button that changes the value from outside. -->
<script lang="ts">
  import {
    DropdownMenuItemIndicator,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
  } from "../index.js";
  import Menu from "./menu.svelte";

  let {
    initial = "small",
    unset = false,
    onValueChange,
    modal = true,
  }: {
    initial?: string;
    /** Starts the bound variable as `undefined`, so the group has no value. */
    unset?: boolean;
    onValueChange?: (value: string) => void;
    modal?: boolean;
  } = $props();

  // svelte-ignore state_referenced_locally
  let value = $state<string | undefined>(unset ? undefined : initial);
</script>

<Menu {modal}>
  <DropdownMenuRadioGroup bind:value {onValueChange}>
    <DropdownMenuRadioItem value="small">
      Small
      <DropdownMenuItemIndicator />
    </DropdownMenuRadioItem>
    <DropdownMenuRadioItem value="large">
      Large
      <DropdownMenuItemIndicator />
    </DropdownMenuRadioItem>
    <DropdownMenuRadioItem value="huge" disabled>Huge</DropdownMenuRadioItem>
  </DropdownMenuRadioGroup>
</Menu>
<output>{String(value)}</output>
<button type="button" onclick={() => (value = "large")}>Large from outside</button>
