<!-- A popup that stays in the DOM while closed. -->
<script lang="ts">
  import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxList,
  } from "../index.js";
</script>

<Combobox>
  <ComboboxInput aria-label="Fruit" />
  <ComboboxContent forceMount>
    <ComboboxEmpty forceMount>No results.</ComboboxEmpty>
    <ComboboxList aria-label="Fruits" />
  </ComboboxContent>
</Combobox>
