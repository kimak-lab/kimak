"use client";

import { useState } from "react";
import { Button, Label, RadioGroup, RadioGroupItem } from "@kimak/ui-react";

export default function RadioGroupControlled() {
  const [value, setValue] = useState("comfortable");

  return (
    <div className="grid gap-4">
      <RadioGroup aria-label="Density" value={value} onValueChange={setValue}>
        <Label>
          <RadioGroupItem value="default" />
          Default
        </Label>
        <Label>
          <RadioGroupItem value="comfortable" />
          Comfortable
        </Label>
        <Label>
          <RadioGroupItem value="compact" />
          Compact
        </Label>
      </RadioGroup>
      <p className="text-sm text-muted-foreground">Density: {value || "none"}.</p>
      <Button variant="outline" size="sm" className="w-fit" onClick={() => setValue("")}>
        Clear
      </Button>
    </div>
  );
}
