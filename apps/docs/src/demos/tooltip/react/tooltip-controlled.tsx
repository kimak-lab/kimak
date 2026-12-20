"use client";

import { useState } from "react";
import { Button, buttonAttrs, Tooltip, TooltipContent, TooltipTrigger } from "@kimak/ui-react";

export default function TooltipControlled() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Tooltip open={open} onOpenChange={setOpen}>
        <TooltipTrigger {...buttonAttrs({ variant: "outline" })}>Save</TooltipTrigger>
        <TooltipContent>Save the document</TooltipContent>
      </Tooltip>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Show tooltip
      </Button>
      <p className="text-sm text-muted-foreground">The tooltip is {open ? "open" : "closed"}.</p>
    </>
  );
}
