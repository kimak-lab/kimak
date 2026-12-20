<script lang="ts">
  import {
    buttonAttrs,
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
  } from "@kimak/ui-svelte";
  import { HugeiconsIcon } from "@hugeicons/svelte";
  import { TextBoldIcon, TextItalicIcon, TextUnderlineIcon } from "@hugeicons/core-free-icons";
</script>

<TooltipProvider>
  <Tooltip>
    <TooltipTrigger {...buttonAttrs({ variant: "outline", size: "icon" })} aria-label="Bold">
      <HugeiconsIcon icon={TextBoldIcon} aria-hidden="true" />
    </TooltipTrigger>
    <TooltipContent>Bold (Ctrl+B)</TooltipContent>
  </Tooltip>
  <Tooltip>
    <TooltipTrigger {...buttonAttrs({ variant: "outline", size: "icon" })} aria-label="Italic">
      <HugeiconsIcon icon={TextItalicIcon} aria-hidden="true" />
    </TooltipTrigger>
    <TooltipContent>Italic (Ctrl+I)</TooltipContent>
  </Tooltip>
  <Tooltip>
    <TooltipTrigger {...buttonAttrs({ variant: "outline", size: "icon" })} aria-label="Underline">
      <HugeiconsIcon icon={TextUnderlineIcon} aria-hidden="true" />
    </TooltipTrigger>
    <TooltipContent>Underline (Ctrl+U)</TooltipContent>
  </Tooltip>
</TooltipProvider>
