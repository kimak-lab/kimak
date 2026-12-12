import { buttonAttrs, Popover, PopoverContent, PopoverTrigger } from "@kimak/ui-react";

const sides = ["top", "right", "bottom", "left"] as const;

export default function PopoverSides() {
  return sides.map((side) => (
    <Popover key={side} side={side}>
      <PopoverTrigger {...buttonAttrs({ variant: "outline" })}>{side}</PopoverTrigger>
      <PopoverContent>
        <p className="text-sm">Placed on the {side}.</p>
      </PopoverContent>
    </Popover>
  ));
}
