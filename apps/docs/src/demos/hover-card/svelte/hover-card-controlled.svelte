<script lang="ts">
  import { Button, HoverCard, HoverCardContent, HoverCardTrigger } from "@kimak/ui-svelte";

  let open = $state(false);
</script>

<HoverCard bind:open>
  <HoverCardTrigger
    href="https://example.com/mira"
    target="_blank"
    rel="noreferrer"
    class="text-sm font-medium underline underline-offset-4"
  >
    @mira
  </HoverCardTrigger>
  <HoverCardContent>
    <p>Mira Chen designs accessible interfaces in Lisbon.</p>
  </HoverCardContent>
</HoverCard>
<Button variant="secondary" onclick={() => (open = true)}>Show card</Button>
<p class="text-sm text-muted-foreground">The card is {open ? "open" : "closed"}.</p>
