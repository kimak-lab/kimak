<script lang="ts">
  import { HoverCard } from "../index.js";
  import Opener from "./opener.svelte";

  let { onRun }: { onRun: () => void } = $props();
</script>

<HoverCard.Root>
  <HoverCard.Trigger href="#profile">Profile</HoverCard.Trigger>
  <HoverCard.Portal>
    <HoverCard.Positioner>
      <HoverCard.Content>Ada Lovelace</HoverCard.Content>
    </HoverCard.Positioner>
  </HoverCard.Portal>
  <Opener {onRun} />
</HoverCard.Root>
