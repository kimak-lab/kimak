"use client";

import { useState } from "react";
import {
  buttonAttrs,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@kimak/ui-react";

const links = [
  { href: "#home", label: "Home" },
  { href: "#projects", label: "Projects" },
  { href: "#team", label: "Team" },
  { href: "#settings", label: "Settings" },
];

export default function SheetNav() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger {...buttonAttrs({ variant: "outline" })}>Menu</SheetTrigger>
      <SheetContent side="left">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
          <SheetDescription>Go to another page.</SheetDescription>
        </SheetHeader>
        <nav aria-label="Main" className="grid gap-1 px-4">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              {...buttonAttrs({ variant: "ghost" })}
              className="justify-start"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
