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
  { value: "react", label: "React" },
  { value: "svelte", label: "Svelte" },
  { value: "vue", label: "Vue" },
];

export default function ComboboxSizes() {
  return (
    <>
      <Field className="w-44">
        <FieldLabel>Small</FieldLabel>
        <Combobox items={frameworks}>
          <ComboboxInput size="sm" placeholder="Search…" />
          <ComboboxContent>
            <ComboboxEmpty>No framework found.</ComboboxEmpty>
            <ComboboxList>
              {(framework) => (
                <ComboboxItem value={framework.value}>{framework.label}</ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Field>
      <Field className="w-44">
        <FieldLabel>Medium</FieldLabel>
        <Combobox items={frameworks}>
          <ComboboxInput placeholder="Search…" />
          <ComboboxContent>
            <ComboboxEmpty>No framework found.</ComboboxEmpty>
            <ComboboxList>
              {(framework) => (
                <ComboboxItem value={framework.value}>{framework.label}</ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Field>
    </>
  );
}
