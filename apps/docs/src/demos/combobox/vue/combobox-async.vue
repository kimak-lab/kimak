<script setup lang="ts">
import { ref, watch } from "vue";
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

interface City {
  value: string;
  label: string;
}

const cities: City[] = [
  { value: "amsterdam", label: "Amsterdam" },
  { value: "antwerp", label: "Antwerp" },
  { value: "athens", label: "Athens" },
  { value: "berlin", label: "Berlin" },
  { value: "bern", label: "Bern" },
  { value: "brussels", label: "Brussels" },
  { value: "budapest", label: "Budapest" },
  { value: "copenhagen", label: "Copenhagen" },
  { value: "dublin", label: "Dublin" },
  { value: "lisbon", label: "Lisbon" },
  { value: "madrid", label: "Madrid" },
  { value: "paris", label: "Paris" },
  { value: "prague", label: "Prague" },
  { value: "rome", label: "Rome" },
  { value: "vienna", label: "Vienna" },
];

// A fake server: it answers after 400 ms, and gives up when `signal` aborts.
function searchCities(query: string, signal: AbortSignal): Promise<City[]> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      resolve(cities.filter((city) => city.label.toLowerCase().includes(query.toLowerCase())));
    }, 400);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

const query = ref("");
const results = ref<City[]>([]);
const loading = ref(false);

watch(query, (text, _previous, onCleanup) => {
  results.value = [];
  if (text.trim() === "") {
    loading.value = false;
    return;
  }
  loading.value = true;
  const controller = new AbortController();
  onCleanup(() => controller.abort());
  searchCities(text, controller.signal).then(
    (found) => {
      results.value = found;
      loading.value = false;
    },
    () => {},
  );
});
</script>

<template>
  <Field class="w-64">
    <FieldLabel>City</FieldLabel>
    <Combobox v-model:input-value="query" :items="results">
      <ComboboxInput placeholder="Search a city…" />
      <ComboboxContent>
        <ComboboxEmpty>
          {{ loading ? "Searching…" : query.trim() === "" ? "Type to search." : "No city found." }}
        </ComboboxEmpty>
        <ComboboxList :filter="null">
          <template #item="{ item }">
            <ComboboxItem :value="item.value">{{ item.label }}</ComboboxItem>
          </template>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  </Field>
</template>
