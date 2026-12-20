"use client";

import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-react";

export default function ToggleGroupRequired() {
  const [value, setValue] = useState<string[]>(["week"]);

  return (
    <ToggleGroup
      aria-label="Calendar view"
      variant="outline"
      value={value}
      onValueChange={(next) => {
        // Pressing the pressed item asks for an empty value. Ignore it, so one item stays on.
        if (next.length > 0) setValue(next);
      }}
    >
      <ToggleGroupItem value="day">Day</ToggleGroupItem>
      <ToggleGroupItem value="week">Week</ToggleGroupItem>
      <ToggleGroupItem value="month">Month</ToggleGroupItem>
    </ToggleGroup>
  );
}
