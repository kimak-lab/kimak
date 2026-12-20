<!-- An item text or an indicator inside a root but outside an item. -->
<script lang="ts">
  import { SelectItemIndicator, SelectItemText, SelectRoot } from "../index.js";

  let { part }: { part: "item-text" | "item-indicator" } = $props();
</script>

<SelectRoot>
  {#if part === "item-text"}
    <SelectItemText>Apple</SelectItemText>
  {:else}
    <SelectItemIndicator />
  {/if}
</SelectRoot>
