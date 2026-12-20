<!-- `items` that a server answer replaces, with the text left unfiltered by the list. -->
<script lang="ts">
  import type { ComboboxItemData } from "@kimak/core";
  import Example from "./example.svelte";
  import { fruitItems } from "./helpers.js";

  let items = $state.raw<ReadonlyArray<ComboboxItemData>>(fruitItems);
</script>

<button type="button" onclick={() => (items = [{ value: "kiwi", label: "Kiwi" }])}>Answer</button>
<Example {items} filter={null} />
