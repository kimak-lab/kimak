"use client";

import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-react";

export default function ToggleGroupControlled() {
  const [value, setValue] = useState<string[]>(["center"]);

  return (
    <>
      <ToggleGroup
        aria-label="Text alignment"
        variant="outline"
        value={value}
        onValueChange={setValue}
      >
        <ToggleGroupItem value="left">Left</ToggleGroupItem>
        <ToggleGroupItem value="center">Center</ToggleGroupItem>
        <ToggleGroupItem value="right">Right</ToggleGroupItem>
      </ToggleGroup>
      <p className="text-sm text-muted-foreground">Alignment: {value[0] ?? "none"}.</p>
    </>
  );
}
