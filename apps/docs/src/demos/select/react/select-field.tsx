"use client";

import { useState } from "react";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@kimak/ui-react";

export default function SelectField() {
  const [country, setCountry] = useState("");
  const [touched, setTouched] = useState(false);

  return (
    <Field invalid={touched && country === ""} required className="w-64">
      <FieldLabel>Country</FieldLabel>
      <Select
        value={country}
        onValueChange={setCountry}
        onOpenChange={(open) => {
          if (!open) setTouched(true);
        }}
      >
        <SelectTrigger>
          <SelectValue placeholder="Select a country" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="id">Indonesia</SelectItem>
          <SelectItem value="jp">Japan</SelectItem>
          <SelectItem value="nl">Netherlands</SelectItem>
        </SelectContent>
      </Select>
      <FieldDescription>Used to calculate shipping.</FieldDescription>
      <FieldError>Choose the country you ship to.</FieldError>
    </Field>
  );
}
