<script setup lang="ts">
import { computed, ref } from "vue";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldDescription,
  FieldError,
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

const value = ref<string[]>([]);
const touched = ref(false);
const invalid = computed(() => touched.value && value.value.length === 0);

function handleOpenChange(open: boolean) {
  if (!open) touched.value = true;
}
</script>

<template>
  <Field :invalid="invalid" required class="w-64">
    <FieldLabel>Country</FieldLabel>
    <Combobox v-model:value="value" :items="countries" @update:open="handleOpenChange">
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
    <FieldDescription>Used to calculate shipping.</FieldDescription>
    <FieldError>Choose the country you ship to.</FieldError>
  </Field>
</template>
