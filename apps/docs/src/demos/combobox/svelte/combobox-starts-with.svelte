<script lang="ts">
  import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
    createComboboxFilter,
    Field,
    FieldLabel,
  } from "@kimak/ui-svelte";

  const fruits = [
    { value: "apple", label: "Apple" },
    { value: "banana", label: "Banana" },
    { value: "blueberry", label: "Blueberry" },
    { value: "cranberry", label: "Cranberry" },
    { value: "grapes", label: "Grapes" },
    { value: "mango", label: "Mango" },
    { value: "orange", label: "Orange" },
    { value: "pineapple", label: "Pineapple" },
  ];

  const { startsWith } = createComboboxFilter();
</script>

<Field class="w-64">
  <FieldLabel>Fruit</FieldLabel>
  <Combobox items={fruits}>
    <ComboboxInput placeholder="Type the start of a fruit…" />
    <ComboboxContent>
      <ComboboxEmpty>No fruit starts with that.</ComboboxEmpty>
      <ComboboxList filter={startsWith}>
        {#snippet item(fruit)}
          <ComboboxItem value={fruit.value}>{fruit.label}</ComboboxItem>
        {/snippet}
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
</Field>
