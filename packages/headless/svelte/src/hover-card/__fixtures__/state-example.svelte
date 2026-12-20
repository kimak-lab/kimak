<script lang="ts">
  import { HoverCard } from "../index.js";
  import StateProbe from "./state-probe.svelte";
</script>

<HoverCard.Root openDelay={0}>
  <HoverCard.Trigger href="#profile">Profile</HoverCard.Trigger>
  <StateProbe />
</HoverCard.Root>
