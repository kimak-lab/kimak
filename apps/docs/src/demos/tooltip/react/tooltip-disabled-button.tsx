import { Button, Tooltip, TooltipContent, TooltipTrigger } from "@kimak/ui-react";

export default function TooltipDisabledButton() {
  return (
    <Tooltip>
      <TooltipTrigger render={<span tabIndex={0} />}>
        <Button disabled>Publish</Button>
      </TooltipTrigger>
      <TooltipContent>Add a title before you publish</TooltipContent>
    </Tooltip>
  );
}
