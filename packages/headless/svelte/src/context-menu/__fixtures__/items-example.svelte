<!-- A checkbox item and a radio group whose parent keeps its state and hears every request:
     function bindings whose getters never change, so the parent decides what happens. -->
<script lang="ts">
  import {
    ContextMenuCheckboxItem,
    ContextMenuItemIndicator,
    ContextMenuRadioGroup,
    ContextMenuRadioItem,
  } from "../index.js";
  import Menu from "./menu.svelte";

  let {
    onCheckedChange,
    onValueChange,
  }: { onCheckedChange: (checked: boolean) => void; onValueChange: (value: string) => void } =
    $props();
</script>

<Menu>
  <ContextMenuCheckboxItem bind:checked={() => true, onCheckedChange}>
    Toolbar
    <ContextMenuItemIndicator />
  </ContextMenuCheckboxItem>
  <ContextMenuRadioGroup bind:value={() => "small", onValueChange}>
    <ContextMenuRadioItem value="small">Small</ContextMenuRadioItem>
    <ContextMenuRadioItem value="large">Large</ContextMenuRadioItem>
  </ContextMenuRadioGroup>
</Menu>
