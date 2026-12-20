"use client";

import { useState } from "react";
import {
  Button,
  buttonAttrs,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@kimak/ui-react";

export default function SheetControlled() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(0);

  return (
    <>
      <Button
        variant="outline"
        onPress={() => {
          setItems(items + 1);
          setOpen(true);
        }}
      >
        Add to cart
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Your cart</SheetTitle>
            <SheetDescription>Review your items, then check out.</SheetDescription>
          </SheetHeader>
          <SheetFooter>
            <SheetClose {...buttonAttrs()}>Check out</SheetClose>
            <SheetClose {...buttonAttrs({ variant: "outline" })}>Keep shopping</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <p className="text-sm text-muted-foreground">
        The cart holds {items} {items === 1 ? "item" : "items"}. The sheet is{" "}
        {open ? "open" : "closed"}.
      </p>
    </>
  );
}
