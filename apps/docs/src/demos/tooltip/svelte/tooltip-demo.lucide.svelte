<script lang="ts">
  import {
    buttonAttrs,
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
  } from "@kimak/ui-svelte";
  import Bold from "@lucide/svelte/icons/bold";
  import Italic from "@lucide/svelte/icons/italic";
  import Underline from "@lucide/svelte/icons/underline";
</script>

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
    <TooltipTrigger {...buttonAttrs({ variant: "outline", size: "icon" })} aria-label="Underline">
      <Underline aria-hidden="true" />
    </TooltipTrigger>
    <TooltipContent>Underline (Ctrl+U)</TooltipContent>
  </Tooltip>
</TooltipProvider>
