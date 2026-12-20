<script setup lang="ts">
import { computed, ref } from "vue";
import {
  Badge,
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

const value = ref(["react", "svelte"]);
const chosen = computed(() =>
  frameworks.filter((framework) => value.value.includes(framework.value)),
);
</script>

<template>
  <Field class="w-72">
    <FieldLabel>Frameworks</FieldLabel>
    <Combobox v-model:value="value" multiple :items="frameworks">
      <ComboboxInput placeholder="Add a framework…" />
      <ComboboxContent>
        <ComboboxEmpty>No framework found.</ComboboxEmpty>
        <ComboboxList>
          <template #item="{ item }">
            <ComboboxItem :value="item.value">{{ item.label }}</ComboboxItem>
          </template>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
    <div class="flex flex-wrap gap-1">
      <Badge
        v-for="framework in chosen"
        :key="framework.value"
        as="button"
        type="button"
        variant="outline"
        :aria-label="`Remove ${framework.label}`"
        @click="value = value.filter((entry) => entry !== framework.value)"
      >
        {{ framework.label }}
        <span aria-hidden="true">×</span>
      </Badge>
    </div>
  </Field>
</template>
