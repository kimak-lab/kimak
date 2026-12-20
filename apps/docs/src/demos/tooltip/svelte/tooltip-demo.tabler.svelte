<script lang="ts">
  import {
    buttonAttrs,
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
  } from "@kimak/ui-svelte";
  import IconBold from "@tabler/icons-svelte/icons/bold";
  import IconItalic from "@tabler/icons-svelte/icons/italic";
  import IconUnderline from "@tabler/icons-svelte/icons/underline";
</script>

<TooltipProvider>
  <Tooltip>
    <TooltipTrigger {...buttonAttrs({ variant: "outline", size: "icon" })} aria-label="Bold">
      <IconBold aria-hidden="true" />
    </TooltipTrigger>
    <TooltipContent>Bold (Ctrl+B)</TooltipContent>
  </Tooltip>
  <Tooltip>
    <TooltipTrigger {...buttonAttrs({ variant: "outline", size: "icon" })} aria-label="Italic">
      <IconItalic aria-hidden="true" />
    </TooltipTrigger>
    <TooltipContent>Italic (Ctrl+I)</TooltipContent>
  </Tooltip>
  <Tooltip>
    <TooltipTrigger {...buttonAttrs({ variant: "outline", size: "icon" })} aria-label="Underline">
      <IconUnderline aria-hidden="true" />
    </TooltipTrigger>
    <TooltipContent>Underline (Ctrl+U)</TooltipContent>
  </Tooltip>
</TooltipProvider>
