"use client";

import { useState } from "react";
import { Toggle } from "@kimak/ui-react";

export default function ToggleControlled() {
  const [pressed, setPressed] = useState(false);

  return (
    <>
      <Toggle variant="outline" pressed={pressed} onPressedChange={setPressed}>
        Bold
      </Toggle>
      <p className="text-sm text-muted-foreground">Bold is {pressed ? "on" : "off"}.</p>
    </>
  );
}
