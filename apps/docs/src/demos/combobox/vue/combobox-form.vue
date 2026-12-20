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

const submitted = ref("");

function handleSubmit(event: Event) {
  const data = new FormData(event.currentTarget as HTMLFormElement);
  submitted.value = JSON.stringify(Object.fromEntries(data));
}
</script>

<template>
  <form class="grid w-64 gap-4" @submit.prevent="handleSubmit" @reset="submitted = ''">
    <Field>
      <FieldLabel>Framework</FieldLabel>
      <Combobox name="framework" required :items="frameworks">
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
    <div class="flex gap-2">
      <Button type="submit">Submit</Button>
      <Button type="reset" variant="outline">Reset</Button>
    </div>
    <output v-if="submitted" class="text-sm text-muted-foreground">{{ submitted }}</output>
  </form>
</template>
