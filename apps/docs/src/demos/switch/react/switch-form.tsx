"use client";

import { useState, type SubmitEvent } from "react";
import { Button, Label, Switch } from "@kimak/ui-react";

export default function SwitchForm() {
  const [submitted, setSubmitted] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitted(JSON.stringify(Object.fromEntries(data)));
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit} onReset={() => setSubmitted("")}>
      <Label>
        <Switch name="alerts" required />
        Security alerts
      </Label>
      <Label>
        <Switch name="digest" value="weekly" defaultChecked />
        Weekly digest
      </Label>
      <div className="flex gap-2">
        <Button type="submit">Save</Button>
        <Button type="reset" variant="outline">
          Reset
        </Button>
      </div>
      {submitted ? <output className="text-sm text-muted-foreground">{submitted}</output> : null}
    </form>
  );
}
