<script lang="ts">
  import { HoverCard, HoverCardContent, HoverCardTrigger } from "../index.js";
</script>

<div data-testid="host">
  <HoverCard openDelay={0}>
    <HoverCardTrigger href="#ada">Ada Lovelace</HoverCardTrigger>
    <HoverCardContent portalled={false}>
      <a href="#notes">Notes</a>
    </HoverCardContent>
  </HoverCard>
</div>
