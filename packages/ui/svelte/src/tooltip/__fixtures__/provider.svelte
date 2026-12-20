<script lang="ts">
  import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../index.js";
</script>

<TooltipProvider openDelay={0}>
  <Tooltip>
    <TooltipTrigger>Bold</TooltipTrigger>
    <TooltipContent>Bold text</TooltipContent>
  </Tooltip>
  <Tooltip>
    <TooltipTrigger>Italic</TooltipTrigger>
    <TooltipContent>Italic text</TooltipContent>
  </Tooltip>
</TooltipProvider>
