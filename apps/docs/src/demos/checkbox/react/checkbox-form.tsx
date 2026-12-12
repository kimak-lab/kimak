"use client";

import { useState, type SubmitEvent } from "react";
import { Button, Checkbox, Label } from "@kimak/ui-react";

export default function CheckboxForm() {
  const [submitted, setSubmitted] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitted(JSON.stringify(Object.fromEntries(data)));
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit} onReset={() => setSubmitted("")}>
      <Label>
        <Checkbox name="terms" required />
        Accept the terms and conditions
      </Label>
      <Label>
        <Checkbox name="newsletter" value="weekly" defaultChecked />
        Send me the weekly newsletter
      </Label>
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
