"use client";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldLabel,
} from "@kimak/ui-react";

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

export default function ComboboxClearable() {
  return (
    <Field className="w-64">
      <FieldLabel>Framework</FieldLabel>
      <Combobox items={frameworks} defaultValue={["react"]}>
        <ComboboxInput placeholder="Search a framework…" showClear />
        <ComboboxContent>
          <ComboboxEmpty>No framework found.</ComboboxEmpty>
          <ComboboxList>
            {(framework) => <ComboboxItem value={framework.value}>{framework.label}</ComboboxItem>}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
