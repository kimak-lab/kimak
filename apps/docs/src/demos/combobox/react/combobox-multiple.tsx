"use client";

import { useState } from "react";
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

export default function ComboboxMultiple() {
  const [value, setValue] = useState<string[]>(["react", "svelte"]);

  return (
    <Field className="w-72">
      <FieldLabel>Frameworks</FieldLabel>
      <Combobox multiple items={frameworks} value={value} onValueChange={setValue}>
        <ComboboxInput placeholder="Add a framework…" />
        <ComboboxContent>
          <ComboboxEmpty>No framework found.</ComboboxEmpty>
          <ComboboxList>
            {(framework) => <ComboboxItem value={framework.value}>{framework.label}</ComboboxItem>}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <div className="flex flex-wrap gap-1">
        {frameworks
          .filter((framework) => value.includes(framework.value))
          .map((framework) => (
            <Badge
              key={framework.value}
              variant="outline"
              render={
                <button
                  type="button"
                  aria-label={`Remove ${framework.label}`}
                  onClick={() => setValue(value.filter((entry) => entry !== framework.value))}
                />
              }
            >
              {framework.label}
              <span aria-hidden="true">×</span>
            </Badge>
          ))}
      </div>
    </Field>
  );
}
