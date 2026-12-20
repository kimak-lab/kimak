<!-- A combobox whose list is laid out by the consumer from `useComboboxItems`. -->
<script lang="ts">
  import type { ComboboxItemData } from "@kimak/core";
  import {
    ComboboxContent,
    ComboboxInput,
    ComboboxList,
    ComboboxPortal,
    ComboboxPositioner,
    ComboboxRoot,
    type ComboboxItemFilter,
  } from "../index.js";
  import Groups from "./groups.svelte";
  import { fruitItems } from "./helpers.js";

  let {
    filter,
    onItems,
    items = fruitItems,
    count = 0,
  }: {
    filter?: ComboboxItemFilter | null;
    onItems?: (items: readonly ComboboxItemData[]) => void;
    items?: ReadonlyArray<ComboboxItemData>;
    count?: number;
  } = $props();
</script>

<ComboboxRoot id="fruit" {items}>
  <ComboboxInput aria-label="Fruit" />
  <ComboboxPortal>
    <ComboboxPositioner>
      <ComboboxContent>
        <ComboboxList aria-label="Fruits">
          <Groups {filter} {onItems} {count} />
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPositioner>
  </ComboboxPortal>
</ComboboxRoot>
