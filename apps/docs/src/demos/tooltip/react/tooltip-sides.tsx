import { buttonAttrs, Tooltip, TooltipContent, TooltipTrigger } from "@kimak/ui-react";

const sides = ["top", "right", "bottom", "left"] as const;

export default function TooltipSides() {
  return sides.map((side) => (
    <Tooltip key={side} side={side}>
      <TooltipTrigger {...buttonAttrs({ variant: "outline" })}>{side}</TooltipTrigger>
      <TooltipContent>Placed on the {side}</TooltipContent>
    </Tooltip>
  ));
}
