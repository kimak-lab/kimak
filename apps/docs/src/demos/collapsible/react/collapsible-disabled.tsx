"use client";

import { useState } from "react";
import {
  buttonAttrs,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Label,
  Switch,
} from "@kimak/ui-react";

export default function CollapsibleDisabled() {
  const [locked, setLocked] = useState(true);

  return (
    <>
      <Collapsible disabled={locked} defaultOpen className="w-full max-w-sm">
        <CollapsibleTrigger {...buttonAttrs({ variant: "outline", size: "sm" })}>
          Billing details
        </CollapsibleTrigger>
        <CollapsibleContent>
          <p className="pt-2 text-sm text-muted-foreground">
            Invoices are sent to billing@example.com.
          </p>
        </CollapsibleContent>
      </Collapsible>
      <Label>
        <Switch checked={locked} onCheckedChange={setLocked} />
        Locked
      </Label>
    </>
  );
}
