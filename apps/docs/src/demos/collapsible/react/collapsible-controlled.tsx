"use client";

import { useState } from "react";
import {
  Button,
  buttonAttrs,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@kimak/ui-react";

export default function CollapsibleControlled() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Collapsible open={open} onOpenChange={setOpen} className="w-full max-w-sm">
        <CollapsibleTrigger {...buttonAttrs({ variant: "outline", size: "sm" })}>
          {open ? "Hide details" : "Show details"}
        </CollapsibleTrigger>
        <CollapsibleContent>
          <p className="pt-2 text-sm text-muted-foreground">
            Your plan renews on the first day of each month.
          </p>
        </CollapsibleContent>
      </Collapsible>
      <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
        Close from outside
      </Button>
      <p className="text-sm text-muted-foreground">The details are {open ? "open" : "closed"}.</p>
    </>
  );
}
