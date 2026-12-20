"use client";

import { useState } from "react";
import { Slider } from "@kimak/ui-react";

export default function SliderControlled() {
  const [value, setValue] = useState([40]);
  const [committed, setCommitted] = useState([40]);

  return (
    <div className="grid w-full max-w-sm gap-3">
      <Slider
        aria-label="Brightness"
        value={value}
        onValueChange={setValue}
        onValueCommit={setCommitted}
      />
      <p className="text-sm text-muted-foreground">
        Value: {value[0]}. Committed: {committed[0]}.
      </p>
    </div>
  );
}
