<!-- An option, a separator, and a labelled group. -->
<script lang="ts">
  import {
    Combobox,
    ComboboxContent,
    ComboboxGroup,
    ComboboxInput,
    ComboboxItem,
    ComboboxLabel,
    ComboboxList,
    ComboboxSeparator,
  } from "../index.js";
</script>

<Combobox>
  <ComboboxInput aria-label="Fruit" />
  <ComboboxContent>
    <ComboboxList aria-label="Fruits">
      <ComboboxItem value="a">A</ComboboxItem>
      <ComboboxSeparator />
      <ComboboxGroup>
        <ComboboxLabel>Stone fruit</ComboboxLabel>
        <ComboboxItem value="plum">Plum</ComboboxItem>
      </ComboboxGroup>
    </ComboboxList>
  </ComboboxContent>
</Combobox>
