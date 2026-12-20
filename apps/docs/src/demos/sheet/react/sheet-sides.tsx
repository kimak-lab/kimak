import {
  buttonAttrs,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@kimak/ui-react";

const sides = ["top", "right", "bottom", "left"] as const;

export default function SheetSides() {
  return sides.map((side) => (
    <Sheet key={side}>
      <SheetTrigger {...buttonAttrs({ variant: "outline" })} className="capitalize">
        {side}
      </SheetTrigger>
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>From the {side}</SheetTitle>
          <SheetDescription>This sheet is fixed to the {side} edge of the screen.</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  ));
}
