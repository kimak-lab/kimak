<script lang="ts">
  import { Popover } from "../index.js";

  // Starts `undefined`: `bind:open` must still receive every change.
  let open = $state<boolean | undefined>();
</script>

<span data-testid="state">{String(open)}</span>
<Popover.Root bind:open>
  <Popover.Trigger>Settings</Popover.Trigger>
  <Popover.Positioner>
    <Popover.Content>
      <button type="button">Compact</button>
    </Popover.Content>
  </Popover.Positioner>
</Popover.Root>
