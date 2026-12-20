<!-- The `filter` prop of the list. -->
<script lang="ts">
  import {
    Combobox,
    ComboboxContent,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
    createComboboxFilter,
  } from "../index.js";
  import { fruits } from "./fruits.js";

  const filter = createComboboxFilter().startsWith;
</script>

<Combobox items={fruits}>
  <ComboboxInput aria-label="Fruit" />
  <ComboboxContent>
    <ComboboxList aria-label="Fruits" {filter}>
      {#snippet item(fruit)}
        <ComboboxItem value={fruit.value}>{fruit.label}</ComboboxItem>
      {/snippet}
    </ComboboxList>
  </ComboboxContent>
</Combobox>
