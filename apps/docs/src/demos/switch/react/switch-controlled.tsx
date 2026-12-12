"use client";

import { useState } from "react";
import { Label, Switch } from "@kimak/ui-react";

export default function SwitchControlled() {
  const [checked, setChecked] = useState(false);

  return (
    <>
      <Label>
        <Switch checked={checked} onCheckedChange={setChecked} />
        Bluetooth
      </Label>
      <p className="text-sm text-muted-foreground">Bluetooth is {checked ? "on" : "off"}.</p>
    </>
  );
}
