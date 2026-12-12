"use client";

import { useState } from "react";
import { buttonAttrs, Popover, PopoverContent, PopoverTrigger } from "@kimak/ui-react";

export default function PopoverControlled() {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger {...buttonAttrs({ variant: "outline" })}>
        {open ? "Close" : "Open"}
      </PopoverTrigger>
      <PopoverContent>
        <button type="button" {...buttonAttrs({ size: "sm" })} onClick={() => setOpen(false)}>
          Close from content
        </button>
      </PopoverContent>
    </Popover>
  );
}
