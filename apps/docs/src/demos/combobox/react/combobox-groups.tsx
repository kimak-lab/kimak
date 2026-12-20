"use client";

import { Fragment } from "react";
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
} from "@kimak/ui-react";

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

function Groups() {
  const visible = new Set(useComboboxItems().map((country) => country.value));
  const matching = groups
    .map((group) => ({ ...group, items: group.items.filter((item) => visible.has(item.value)) }))
    .filter((group) => group.items.length > 0);

  return (
    <ComboboxList>
      {matching.map((group, index) => (
        <Fragment key={group.label}>
          {index > 0 ? <ComboboxSeparator /> : null}
          <ComboboxGroup>
            <ComboboxLabel>{group.label}</ComboboxLabel>
            {group.items.map((country) => (
              <ComboboxItem key={country.value} value={country.value}>
                {country.label}
              </ComboboxItem>
            ))}
          </ComboboxGroup>
        </Fragment>
      ))}
    </ComboboxList>
  );
}

export default function ComboboxGroups() {
  return (
    <Field className="w-64">
      <FieldLabel>Country</FieldLabel>
      <Combobox items={countries}>
        <ComboboxInput placeholder="Search a country…" />
        <ComboboxContent>
          <ComboboxEmpty>No country found.</ComboboxEmpty>
          <Groups />
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
