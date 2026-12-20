<!-- An item text or an indicator inside a root but outside an item. -->
<script lang="ts">
  import { ComboboxItemIndicator, ComboboxItemText, ComboboxRoot } from "../index.js";

  let { part }: { part: "item-text" | "item-indicator" } = $props();
</script>

<ComboboxRoot>
  {#if part === "item-text"}
    <ComboboxItemText>Apple</ComboboxItemText>
  {:else}
    <ComboboxItemIndicator />
  {/if}
</ComboboxRoot>
