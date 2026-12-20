"use client";

import { useState } from "react";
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

export default function ComboboxField() {
  const [value, setValue] = useState<string[]>([]);
  const [touched, setTouched] = useState(false);

  return (
    <Field invalid={touched && value.length === 0} required className="w-64">
      <FieldLabel>Country</FieldLabel>
      <Combobox
        items={countries}
        value={value}
        onValueChange={setValue}
        onOpenChange={(open) => {
          if (!open) setTouched(true);
        }}
      >
        <ComboboxInput placeholder="Search a country…" />
        <ComboboxContent>
          <ComboboxEmpty>No country found.</ComboboxEmpty>
          <ComboboxList>
            {(country) => <ComboboxItem value={country.value}>{country.label}</ComboboxItem>}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FieldDescription>Used to calculate shipping.</FieldDescription>
      <FieldError>Choose the country you ship to.</FieldError>
    </Field>
  );
}
