"use client";

import { useState } from "react";
import {
  Button,
  buttonAttrs,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@kimak/ui-react";

export default function DropdownMenuControlled() {
  const [open, setOpen] = useState(false);
  const [action, setAction] = useState("none");

  return (
    <>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger {...buttonAttrs({ variant: "outline" })}>Actions</DropdownMenuTrigger>
        <DropdownMenuContent className="w-40">
          <DropdownMenuItem onClick={() => setAction("Copy")}>Copy</DropdownMenuItem>
          <DropdownMenuItem onClick={() => setAction("Paste")}>Paste</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button variant="ghost" onPress={() => setOpen(true)}>
        Open the menu
      </Button>
      <p className="text-sm text-muted-foreground">
        The menu is {open ? "open" : "closed"}. Last action: {action}.
      </p>
    </>
  );
}
