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

export default function ComboboxDemo() {
  return (
    <Field className="w-64">
      <FieldLabel>Country</FieldLabel>
      <Combobox items={countries}>
        <ComboboxInput placeholder="Search a country…" />
        <ComboboxContent>
          <ComboboxEmpty>No country found.</ComboboxEmpty>
          <ComboboxList>
            {(country) => <ComboboxItem value={country.value}>{country.label}</ComboboxItem>}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
