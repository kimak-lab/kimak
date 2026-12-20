<!-- A combobox inside a field. -->
<script lang="ts">
  import { Field, FieldDescription, FieldError, FieldLabel } from "../../field/index.js";
  import {
    Combobox,
    ComboboxContent,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
  } from "../index.js";
  import { fruits } from "./fruits.js";
</script>

<Field invalid required>
  <FieldLabel>Fruit</FieldLabel>
  <Combobox items={fruits}>
    <ComboboxInput placeholder="Search fruit" />
    <ComboboxContent>
      <ComboboxList>
        {#snippet item(fruit)}
          <ComboboxItem value={fruit.value}>{fruit.label}</ComboboxItem>
        {/snippet}
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
  <FieldDescription>Pick one.</FieldDescription>
  <FieldError>Pick a fruit.</FieldError>
</Field>
