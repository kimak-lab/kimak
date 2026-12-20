"use client";

import { useId, useState, type SubmitEvent } from "react";
import { Button, Label, RadioGroup, RadioGroupItem } from "@kimak/ui-react";

export default function RadioGroupForm() {
  const id = useId();
  const [submitted, setSubmitted] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitted(JSON.stringify(Object.fromEntries(data)));
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit} onReset={() => setSubmitted("")}>
      <div className="grid gap-3">
        <Label id={id}>Delivery speed</Label>
        <RadioGroup aria-labelledby={id} name="delivery" required>
          <Label>
            <RadioGroupItem value="standard" />
            Standard
          </Label>
          <Label>
            <RadioGroupItem value="express" />
            Express
          </Label>
        </RadioGroup>
      </div>
      <div className="flex gap-2">
        <Button type="submit">Order</Button>
        <Button type="reset" variant="outline">
          Reset
        </Button>
      </div>
      {submitted ? <output className="text-sm text-muted-foreground">{submitted}</output> : null}
    </form>
  );
}
