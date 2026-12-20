"use client";

import { useState, type SubmitEvent } from "react";
import {
  Button,
  Field,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@kimak/ui-react";

export default function SelectForm() {
  const [submitted, setSubmitted] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitted(JSON.stringify(Object.fromEntries(data)));
  }

  return (
    <form className="grid w-56 gap-4" onSubmit={handleSubmit} onReset={() => setSubmitted("")}>
      <Field>
        <FieldLabel>Fruit</FieldLabel>
        <Select name="fruit" required>
          <SelectTrigger>
            <SelectValue placeholder="Pick a fruit" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="apple">Apple</SelectItem>
            <SelectItem value="banana">Banana</SelectItem>
            <SelectItem value="blueberry">Blueberry</SelectItem>
          </SelectContent>
        </Select>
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
