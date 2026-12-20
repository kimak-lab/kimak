<script lang="ts">
  import { HoverCard, HoverCardContent, HoverCardTrigger } from "../index.js";
  import Status from "./status.svelte";
</script>

<HoverCard defaultOpen>
  <HoverCardTrigger href="#ada">Ada Lovelace</HoverCardTrigger>
  <HoverCardContent>Mathematician</HoverCardContent>
  <Status />
</HoverCard>
