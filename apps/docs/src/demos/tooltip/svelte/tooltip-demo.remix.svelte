<script lang="ts">
  import {
    buttonAttrs,
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
  } from "@kimak/ui-svelte";
  import RiBold from "svelte-remixicon/RiBold.svelte";
  import RiItalic from "svelte-remixicon/RiItalic.svelte";
  import RiUnderline from "svelte-remixicon/RiUnderline.svelte";
</script>

<TooltipProvider>
  <Tooltip>
    <TooltipTrigger {...buttonAttrs({ variant: "outline", size: "icon" })} aria-label="Bold">
      <RiBold aria-hidden="true" />
    </TooltipTrigger>
    <TooltipContent>Bold (Ctrl+B)</TooltipContent>
  </Tooltip>
  <Tooltip>
    <TooltipTrigger {...buttonAttrs({ variant: "outline", size: "icon" })} aria-label="Italic">
      <RiItalic aria-hidden="true" />
    </TooltipTrigger>
    <TooltipContent>Italic (Ctrl+I)</TooltipContent>
  </Tooltip>
  <Tooltip>
    <TooltipTrigger {...buttonAttrs({ variant: "outline", size: "icon" })} aria-label="Underline">
      <RiUnderline aria-hidden="true" />
    </TooltipTrigger>
    <TooltipContent>Underline (Ctrl+U)</TooltipContent>
  </Tooltip>
</TooltipProvider>
