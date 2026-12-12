"use client";

import { useState } from "react";
import { Checkbox, Label, type CheckboxCheckedState } from "@kimak/ui-react";

export default function CheckboxCustomIndicator() {
  const [checked, setChecked] = useState<CheckboxCheckedState>("indeterminate");

  return (
    <Label>
      <Checkbox checked={checked} onCheckedChange={setChecked}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={checked === "indeterminate" ? "M6 12h12" : "M5 12l5 5 9-10"} />
        </svg>
      </Checkbox>
      Include archived projects
    </Label>
  );
}
