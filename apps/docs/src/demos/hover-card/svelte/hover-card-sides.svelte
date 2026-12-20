<script lang="ts">
  import { HoverCard, HoverCardContent, HoverCardTrigger } from "@kimak/ui-svelte";

  const sides = ["top", "right", "bottom", "left"] as const;
</script>

{#each sides as side (side)}
  <HoverCard {side}>
    <HoverCardTrigger
      href={`https://example.com/${side}`}
      target="_blank"
      rel="noreferrer"
      class="text-sm underline underline-offset-4"
    >
      {side}
    </HoverCardTrigger>
    <HoverCardContent>
      <p>Placed on the {side}.</p>
    </HoverCardContent>
  </HoverCard>
{/each}
