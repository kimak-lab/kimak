"use client";

import { useState } from "react";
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

export default function ComboboxControlled() {
  const [value, setValue] = useState<string[]>(["vue"]);
  const [inputValue, setInputValue] = useState("Vue");

  return (
    <>
      <Field className="w-56">
        <FieldLabel>Framework</FieldLabel>
        <Combobox
          items={frameworks}
          value={value}
          onValueChange={setValue}
          inputValue={inputValue}
          onInputValueChange={setInputValue}
        >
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
      <Button variant="outline" onPress={() => setValue(["solid"])}>
        Set to Solid
      </Button>
      <Button variant="ghost" onPress={() => setValue([])}>
        Clear
      </Button>
      <p className="text-sm text-muted-foreground">
        Value: {JSON.stringify(value)}, text: {JSON.stringify(inputValue)}
      </p>
    </>
  );
}
