<script setup lang="ts">
import { ref } from "vue";
import {
  Button,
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
  { value: "preact", label: "Preact" },
  { value: "qwik", label: "Qwik" },
  { value: "react", label: "React" },
  { value: "solid", label: "Solid" },
  { value: "svelte", label: "Svelte" },
  { value: "vue", label: "Vue" },
];

const value = ref(["vue"]);
const inputValue = ref("Vue");
</script>

<template>
  <Field class="w-56">
    <FieldLabel>Framework</FieldLabel>
    <Combobox v-model:value="value" v-model:input-value="inputValue" :items="frameworks">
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
  <Button variant="outline" @press="value = ['solid']">Set to Solid</Button>
  <Button variant="ghost" @press="value = []">Clear</Button>
  <p class="text-sm text-muted-foreground">
    Value: {{ JSON.stringify(value) }}, text: {{ JSON.stringify(inputValue) }}
  </p>
</template>
