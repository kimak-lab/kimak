<script lang="ts">
  import { buttonAttrs, Tooltip, TooltipContent, TooltipTrigger } from "@kimak/ui-svelte";
</script>

<Tooltip>
  <TooltipTrigger {...buttonAttrs({ variant: "outline" })}>Save</TooltipTrigger>
  <TooltipContent showArrow={false}>Save the document</TooltipContent>
</Tooltip>
