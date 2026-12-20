"use client";

import { useId, useState, type SubmitEvent } from "react";
import { Button, Label, Slider } from "@kimak/ui-react";

const thumbNames = ["Minimum price", "Maximum price"];

export default function SliderForm() {
  const id = useId();
  const [submitted, setSubmitted] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitted(Array.from(data, ([name, value]) => `${name}=${value}`).join(", "));
  }

  return (
    <form
      className="grid w-full max-w-sm gap-5"
      onSubmit={handleSubmit}
      onReset={() => setSubmitted("")}
    >
      <div className="grid gap-3">
        <Label id={id}>Volume</Label>
        <Slider aria-labelledby={id} name="volume" defaultValue={[50]} />
      </div>
      <div className="grid gap-3">
        <span className="text-sm font-medium">Price range</span>
        <Slider
          name="price"
          defaultValue={[20, 80]}
          thumbProps={(index) => ({ "aria-label": thumbNames[index] })}
        />
      </div>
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
