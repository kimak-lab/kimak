<script setup lang="ts">
import { defineComponent, Fragment, h } from "vue";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  Field,
  FieldLabel,
  useComboboxItems,
} from "@kimak/ui-vue";

const groups = [
  {
    label: "Africa",
    items: [
      { value: "ci", label: "Côte d'Ivoire" },
      { value: "ke", label: "Kenya" },
      { value: "ma", label: "Morocco" },
    ],
  },
  {
    label: "Asia",
    items: [
      { value: "id", label: "Indonesia" },
      { value: "jp", label: "Japan" },
      { value: "tr", label: "Türkiye" },
    ],
  },
  {
    label: "Europe",
    items: [
      { value: "fr", label: "France" },
      { value: "nl", label: "Netherlands" },
      { value: "pt", label: "Portugal" },
    ],
  },
];

const countries = groups.flatMap((group) => group.items);

// The hook reads the combobox it is rendered in, so it runs in a component inside `Combobox`.
const Groups = defineComponent(() => {
  const getVisible = useComboboxItems();

  return () => {
    const visible = new Set(getVisible().map((country) => country.value));
    const matching = groups
      .map((group) => ({ ...group, items: group.items.filter((item) => visible.has(item.value)) }))
      .filter((group) => group.items.length > 0);

    return h(ComboboxList, null, () =>
      matching.map((group, index) =>
        h(Fragment, { key: group.label }, [
          index > 0 ? h(ComboboxSeparator) : null,
          h(ComboboxGroup, null, () => [
            h(ComboboxLabel, null, () => group.label),
            ...group.items.map((country) =>
              h(ComboboxItem, { key: country.value, value: country.value }, () => country.label),
            ),
          ]),
        ]),
      ),
    );
  };
});
</script>

<template>
  <Field class="w-64">
    <FieldLabel>Country</FieldLabel>
    <Combobox :items="countries">
      <ComboboxInput placeholder="Search a country…" />
      <ComboboxContent>
        <ComboboxEmpty>No country found.</ComboboxEmpty>
        <Groups />
      </ComboboxContent>
    </Combobox>
  </Field>
</template>
