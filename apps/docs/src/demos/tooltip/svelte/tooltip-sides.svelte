<script lang="ts">
  import { buttonAttrs, Tooltip, TooltipContent, TooltipTrigger } from "@kimak/ui-svelte";

  const sides = ["top", "right", "bottom", "left"] as const;
</script>

{#each sides as side (side)}
  <Tooltip {side}>
    <TooltipTrigger {...buttonAttrs({ variant: "outline" })}>{side}</TooltipTrigger>
    <TooltipContent>Placed on the {side}</TooltipContent>
  </Tooltip>
{/each}
