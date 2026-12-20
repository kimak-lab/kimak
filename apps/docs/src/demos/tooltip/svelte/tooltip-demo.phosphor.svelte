<script lang="ts">
  import {
    buttonAttrs,
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
  } from "@kimak/ui-svelte";
  import TextBIcon from "phosphor-svelte/lib/TextBIcon";
  import TextItalicIcon from "phosphor-svelte/lib/TextItalicIcon";
  import TextUnderlineIcon from "phosphor-svelte/lib/TextUnderlineIcon";
</script>

<TooltipProvider>
  <Tooltip>
    <TooltipTrigger {...buttonAttrs({ variant: "outline", size: "icon" })} aria-label="Bold">
      <TextBIcon aria-hidden="true" />
    </TooltipTrigger>
    <TooltipContent>Bold (Ctrl+B)</TooltipContent>
  </Tooltip>
  <Tooltip>
    <TooltipTrigger {...buttonAttrs({ variant: "outline", size: "icon" })} aria-label="Italic">
      <TextItalicIcon aria-hidden="true" />
    </TooltipTrigger>
    <TooltipContent>Italic (Ctrl+I)</TooltipContent>
  </Tooltip>
  <Tooltip>
    <TooltipTrigger {...buttonAttrs({ variant: "outline", size: "icon" })} aria-label="Underline">
      <TextUnderlineIcon aria-hidden="true" />
    </TooltipTrigger>
    <TooltipContent>Underline (Ctrl+U)</TooltipContent>
  </Tooltip>
</TooltipProvider>
