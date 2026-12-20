<script lang="ts">
  import { Tooltip } from "../index.js";
</script>

<Tooltip.Root openDelay={0}>
  <Tooltip.Trigger as="a" href="/docs" data-testid="custom">Docs</Tooltip.Trigger>
  <Tooltip.Portal>
    <Tooltip.Positioner>
      <Tooltip.Content>Open the docs</Tooltip.Content>
    </Tooltip.Positioner>
  </Tooltip.Portal>
</Tooltip.Root>
