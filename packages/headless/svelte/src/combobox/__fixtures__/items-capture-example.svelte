<!-- `useComboboxItems` under a root without `items`, and under one with `inputValue` given from
     outside. -->
<script lang="ts">
  import type { ComboboxItemData } from "@kimak/core";
  import { ComboboxInput, ComboboxRoot } from "../index.js";
  import { fruitItems } from "./helpers.js";
  import ItemsCapture from "./items-capture.svelte";

  let {
    onItems,
    withItems = false,
    text,
  }: {
    onItems: (items: readonly ComboboxItemData[]) => void;
    withItems?: boolean;
    text?: string;
  } = $props();
</script>

<ComboboxRoot
  id="fruit"
  items={withItems ? fruitItems : undefined}
  inputValue={text}
  defaultOpen={withItems}
>
  <ComboboxInput aria-label="Fruit" />
  <ItemsCapture {onItems} />
</ComboboxRoot>
