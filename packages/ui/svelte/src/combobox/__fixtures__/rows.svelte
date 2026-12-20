<script lang="ts">
  import { ComboboxItem, useComboboxItems } from "../index.js";

  const getItems = useComboboxItems();
</script>

{#each getItems() as fruit (fruit.value)}
  <ComboboxItem value={fruit.value}>{fruit.label}</ComboboxItem>
{/each}
