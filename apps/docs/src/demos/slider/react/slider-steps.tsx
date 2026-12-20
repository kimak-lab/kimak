"use client";

import { useState } from "react";
import { Slider } from "@kimak/ui-react";

export default function SliderSteps() {
  const [value, setValue] = useState([21]);

  return (
    <div className="grid w-full max-w-sm gap-3">
      <p className="text-sm font-medium">Temperature: {value[0]} °C</p>
      <Slider
        aria-label="Temperature"
        min={16}
        max={30}
        step={0.5}
        largeStep={2}
        value={value}
        onValueChange={setValue}
      />
    </div>
  );
}
