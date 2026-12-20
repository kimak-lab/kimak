import {
  buttonAttrs,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@kimak/ui-react";
import { Bold, Italic, Underline } from "lucide-react";

export default function TooltipDemo() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger {...buttonAttrs({ variant: "outline", size: "icon" })} aria-label="Bold">
          <Bold aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>Bold (Ctrl+B)</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger {...buttonAttrs({ variant: "outline", size: "icon" })} aria-label="Italic">
          <Italic aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>Italic (Ctrl+I)</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger
          {...buttonAttrs({ variant: "outline", size: "icon" })}
          aria-label="Underline"
        >
          <Underline aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>Underline (Ctrl+U)</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
