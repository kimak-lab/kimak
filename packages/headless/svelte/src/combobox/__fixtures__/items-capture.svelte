<script lang="ts">
  import type { ComboboxItemData } from "@kimak/core";
  import { useComboboxItems } from "../index.js";

  let { onItems }: { onItems: (items: readonly ComboboxItemData[]) => void } = $props();
  const getItems = useComboboxItems();
  $effect(() => {
    onItems(getItems());
  });
</script>
