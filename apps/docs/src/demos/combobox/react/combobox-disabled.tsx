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
  { value: "preact", label: "Preact", disabled: true },
  { value: "react", label: "React" },
  { value: "svelte", label: "Svelte" },
  { value: "vue", label: "Vue" },
];

export default function ComboboxDisabled() {
  return (
    <>
      <Field className="w-52">
        <FieldLabel>Disabled</FieldLabel>
        <Combobox disabled items={frameworks} defaultValue={["react"]}>
          <ComboboxInput placeholder="Search a framework…" />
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
      <Field className="w-52">
        <FieldLabel>Read-only</FieldLabel>
        <Combobox readOnly items={frameworks} defaultValue={["vue"]}>
          <ComboboxInput placeholder="Search a framework…" />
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
      <Field className="w-52">
        <FieldLabel>Disabled option</FieldLabel>
        <Combobox items={frameworks}>
          <ComboboxInput placeholder="Search a framework…" />
          <ComboboxContent>
            <ComboboxEmpty>No framework found.</ComboboxEmpty>
            <ComboboxList>
              {(framework) => (
                <ComboboxItem value={framework.value} disabled={framework.disabled}>
                  {framework.label}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Field>
    </>
  );
}
