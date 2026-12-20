"use client";

import { useId, useState } from "react";
import { Label, Slider } from "@kimak/ui-react";

export default function SliderDemo() {
  const id = useId();
  const [value, setValue] = useState([50]);

  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="flex items-center justify-between">
        <Label id={id}>Volume</Label>
        <output className="text-sm text-muted-foreground">{value[0]}</output>
      </div>
      <Slider aria-labelledby={id} value={value} onValueChange={setValue} />
    </div>
  );
}
