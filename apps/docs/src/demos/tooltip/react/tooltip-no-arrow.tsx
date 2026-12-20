import { buttonAttrs, Tooltip, TooltipContent, TooltipTrigger } from "@kimak/ui-react";

export default function TooltipNoArrow() {
  return (
    <Tooltip>
      <TooltipTrigger {...buttonAttrs({ variant: "outline" })}>Save</TooltipTrigger>
      <TooltipContent showArrow={false}>Save the document</TooltipContent>
    </Tooltip>
  );
}
