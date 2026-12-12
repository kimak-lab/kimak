"use client";

import { useState } from "react";
import { Checkbox, Label, type CheckboxCheckedState } from "@kimak/ui-react";

export default function CheckboxControlled() {
  const [checked, setChecked] = useState<CheckboxCheckedState>(false);

  return (
    <>
      <Label>
        <Checkbox checked={checked} onCheckedChange={setChecked} />
        Show hidden files
      </Label>
      <p className="text-sm text-muted-foreground">
        Hidden files are {checked ? "shown" : "not shown"}.
      </p>
    </>
  );
}
