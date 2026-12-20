"use client";

import { useState, type SubmitEvent } from "react";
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

export default function ComboboxForm() {
  const [submitted, setSubmitted] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitted(JSON.stringify(Object.fromEntries(data)));
  }

  return (
    <form className="grid w-64 gap-4" onSubmit={handleSubmit} onReset={() => setSubmitted("")}>
      <Field>
        <FieldLabel>Framework</FieldLabel>
        <Combobox name="framework" required items={frameworks}>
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
      <div className="flex gap-2">
        <Button type="submit">Submit</Button>
        <Button type="reset" variant="outline">
          Reset
        </Button>
      </div>
      {submitted ? <output className="text-sm text-muted-foreground">{submitted}</output> : null}
    </form>
  );
}
