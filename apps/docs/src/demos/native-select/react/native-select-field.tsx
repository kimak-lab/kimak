"use client";

import { useState } from "react";
import { Field, FieldDescription, FieldError, FieldLabel, NativeSelect } from "@kimak/ui-react";

export default function NativeSelectField() {
  const [country, setCountry] = useState("ID");

  return (
    <Field invalid={country === ""} required className="max-w-sm">
      <FieldLabel>Country</FieldLabel>
      <NativeSelect
        autoComplete="country"
        value={country}
        onChange={(event) => setCountry(event.target.value)}
      >
        <option value="">Select a country</option>
        <option value="ID">Indonesia</option>
        <option value="JP">Japan</option>
        <option value="NL">Netherlands</option>
      </NativeSelect>
      <FieldDescription>Used to calculate shipping.</FieldDescription>
      <FieldError>Choose the country you ship to.</FieldError>
    </Field>
  );
}
