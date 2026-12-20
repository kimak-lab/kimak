<script lang="ts">
  import { Sheet } from "../index.js";

  // Starts `undefined`: `bind:open` must still receive every change.
  let open = $state<boolean | undefined>();
</script>

<span data-testid="state">{String(open)}</span>
<Sheet.Root bind:open>
  <Sheet.Trigger>Open filters</Sheet.Trigger>
  <Sheet.Portal>
    <Sheet.Content aria-label="Unbound">
      <button type="button">Apply</button>
    </Sheet.Content>
  </Sheet.Portal>
</Sheet.Root>
