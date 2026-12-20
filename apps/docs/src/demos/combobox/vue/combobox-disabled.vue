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

const frameworks = [
  { value: "angular", label: "Angular" },
  { value: "astro", label: "Astro" },
  { value: "preact", label: "Preact", disabled: true },
  { value: "react", label: "React" },
  { value: "svelte", label: "Svelte" },
  { value: "vue", label: "Vue" },
];
</script>

<template>
  <Field class="w-52">
    <FieldLabel>Disabled</FieldLabel>
    <Combobox disabled :items="frameworks" :default-value="['react']">
      <ComboboxInput placeholder="Search a framework…" />
      <ComboboxContent>
        <ComboboxEmpty>No framework found.</ComboboxEmpty>
        <ComboboxList>
          <template #item="{ item }">
            <ComboboxItem :value="item.value">{{ item.label }}</ComboboxItem>
          </template>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  </Field>
  <Field class="w-52">
    <FieldLabel>Read-only</FieldLabel>
    <Combobox read-only :items="frameworks" :default-value="['vue']">
      <ComboboxInput placeholder="Search a framework…" />
      <ComboboxContent>
        <ComboboxEmpty>No framework found.</ComboboxEmpty>
        <ComboboxList>
          <template #item="{ item }">
            <ComboboxItem :value="item.value">{{ item.label }}</ComboboxItem>
          </template>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  </Field>
  <Field class="w-52">
    <FieldLabel>Disabled option</FieldLabel>
    <Combobox :items="frameworks">
      <ComboboxInput placeholder="Search a framework…" />
      <ComboboxContent>
        <ComboboxEmpty>No framework found.</ComboboxEmpty>
        <ComboboxList>
          <template #item="{ item }">
            <ComboboxItem :value="item.value" :disabled="item.disabled">
              {{ item.label }}
            </ComboboxItem>
          </template>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  </Field>
</template>
