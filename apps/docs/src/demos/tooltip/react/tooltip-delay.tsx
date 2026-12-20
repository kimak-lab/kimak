import {
  buttonAttrs,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@kimak/ui-react";

export default function TooltipDelay() {
  return (
    <>
      <Tooltip openDelay={100}>
        <TooltipTrigger {...buttonAttrs({ variant: "outline" })}>Own delay</TooltipTrigger>
        <TooltipContent>Opens after 100 ms</TooltipContent>
      </Tooltip>
      <TooltipProvider openDelay={1200}>
        <Tooltip>
          <TooltipTrigger {...buttonAttrs({ variant: "outline" })}>First</TooltipTrigger>
          <TooltipContent>Opens after 1.2 s</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger {...buttonAttrs({ variant: "outline" })}>Second</TooltipTrigger>
          <TooltipContent>Opens at once after the first</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </>
  );
}
