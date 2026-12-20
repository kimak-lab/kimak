<!-- A parent that keeps its state and hears every request: function bindings whose getters
     never change. -->
<script lang="ts">
  import {
    ContextMenu,
    ContextMenuCheckboxItem,
    ContextMenuContent,
    ContextMenuRadioGroup,
    ContextMenuRadioItem,
    ContextMenuTrigger,
  } from "../index.js";

  let {
    onCheckedChange,
    onValueChange,
  }: { onCheckedChange: (checked: boolean) => void; onValueChange: (value: string) => void } =
    $props();
</script>

<ContextMenu>
  <ContextMenuTrigger>Canvas</ContextMenuTrigger>
  <ContextMenuContent aria-label="View">
    <ContextMenuCheckboxItem bind:checked={() => false, onCheckedChange}>
      Toolbar
    </ContextMenuCheckboxItem>
    <ContextMenuRadioGroup bind:value={() => "a", onValueChange}>
      <ContextMenuRadioItem value="a">A</ContextMenuRadioItem>
      <ContextMenuRadioItem value="b">B</ContextMenuRadioItem>
    </ContextMenuRadioGroup>
  </ContextMenuContent>
</ContextMenu>
