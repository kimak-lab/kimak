<script setup lang="ts">
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldLabel,
} from "@kimak/ui-vue";

const countries = [
  { value: "br", label: "Brazil" },
  { value: "ci", label: "Côte d'Ivoire" },
  { value: "fr", label: "France" },
  { value: "de", label: "Germany" },
  { value: "id", label: "Indonesia" },
  { value: "jp", label: "Japan" },
  { value: "nl", label: "Netherlands" },
  { value: "pt", label: "Portugal" },
  { value: "es", label: "Spain" },
  { value: "tr", label: "Türkiye" },
];
</script>

<template>
  <Field class="w-64">
    <FieldLabel>Country</FieldLabel>
    <Combobox :items="countries">
      <ComboboxInput placeholder="Search a country…" />
      <ComboboxContent>
        <ComboboxEmpty>No country found.</ComboboxEmpty>
        <ComboboxList>
          <template #item="{ item }">
            <ComboboxItem :value="item.value">{{ item.label }}</ComboboxItem>
          </template>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  </Field>
</template>
