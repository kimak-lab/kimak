<script lang="ts">
  import { HoverCard, HoverCardContent, HoverCardTrigger } from "../index.js";

  let open = $state(false);
</script>

<span data-testid="state">{open ? "open" : "closed"}</span>
<button type="button" onclick={() => (open = true)}>Open from outside</button>
<HoverCard bind:open openDelay={0}>
  <HoverCardTrigger href="#ada">Ada Lovelace</HoverCardTrigger>
  <HoverCardContent data-testid="content">Mathematician</HoverCardContent>
</HoverCard>
