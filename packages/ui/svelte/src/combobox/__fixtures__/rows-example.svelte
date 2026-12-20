<!-- A list the consumer lays out from `useComboboxItems`. -->
<script lang="ts">
  import { Combobox, ComboboxContent, ComboboxInput, ComboboxList } from "../index.js";
  import { fruits } from "./fruits.js";
  import Rows from "./rows.svelte";
</script>

<Combobox items={fruits}>
  <ComboboxInput aria-label="Fruit" />
  <ComboboxContent>
    <ComboboxList aria-label="Fruits">
      <Rows />
    </ComboboxList>
  </ComboboxContent>
</Combobox>
