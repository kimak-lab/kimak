<!-- A combobox whose value is read through `useCombobox`. -->
<script lang="ts">
  import {
    Combobox,
    ComboboxContent,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
  } from "../index.js";
  import { fruits } from "./fruits.js";
  import Status from "./status.svelte";
</script>

<Combobox items={fruits}>
  <ComboboxInput aria-label="Fruit" />
  <Status />
  <ComboboxContent>
    <ComboboxList aria-label="Fruits">
      <ComboboxItem value="plum">Plum</ComboboxItem>
    </ComboboxList>
  </ComboboxContent>
</Combobox>
