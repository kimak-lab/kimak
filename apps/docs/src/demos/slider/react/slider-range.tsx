"use client";

import { useState } from "react";
import { Slider } from "@kimak/ui-react";

const thumbNames = ["Minimum price", "Maximum price"];

export default function SliderRange() {
  const [value, setValue] = useState([25, 75]);

  return (
    <div className="grid w-full max-w-sm gap-3">
      <p className="text-sm font-medium">
        Price: ${value[0]} to ${value[1]}
      </p>
      <Slider
        value={value}
        onValueChange={setValue}
        thumbProps={(index) => ({ "aria-label": thumbNames[index] })}
      />
    </div>
  );
}
