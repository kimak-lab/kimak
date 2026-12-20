import { Tooltip, TooltipContent, TooltipTrigger } from "@kimak/ui-react";

export default function TooltipCustomTrigger() {
  return (
    <Tooltip>
      <TooltipTrigger
        render={<a href="/docs/components/button" />}
        className="text-sm underline underline-offset-4"
      >
        Button
      </TooltipTrigger>
      <TooltipContent>Variants, sizes, and the loading state</TooltipContent>
    </Tooltip>
  );
}
