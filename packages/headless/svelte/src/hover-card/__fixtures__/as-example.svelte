<script lang="ts">
  import { HoverCard } from "../index.js";
</script>

<HoverCard.Root openDelay={0}>
  <HoverCard.Trigger as="button" type="button" data-testid="custom">Profile</HoverCard.Trigger>
  <HoverCard.Portal>
    <HoverCard.Positioner>
      <HoverCard.Content>Ada Lovelace</HoverCard.Content>
    </HoverCard.Positioner>
  </HoverCard.Portal>
</HoverCard.Root>
