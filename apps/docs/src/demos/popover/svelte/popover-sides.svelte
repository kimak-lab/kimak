<script lang="ts">
  import { buttonAttrs, Popover, PopoverContent, PopoverTrigger } from "@kimak/ui-svelte";

  const sides = ["top", "right", "bottom", "left"] as const;
</script>

{#each sides as side (side)}
  <Popover {side}>
    <PopoverTrigger {...buttonAttrs({ variant: "outline" })}>{side}</PopoverTrigger>
    <PopoverContent>
      <p class="text-sm">Placed on the {side}.</p>
    </PopoverContent>
  </Popover>
{/each}
