<script lang="ts">
  import { Sheet } from "../index.js";

  let open = $state(false);
</script>

<span data-testid="state">{open ? "open" : "closed"}</span>
<Sheet.Root bind:open>
  <Sheet.Trigger>Open filters</Sheet.Trigger>
  <Sheet.Portal>
    <Sheet.Content aria-label="Controlled">
      <button type="button">Apply</button>
    </Sheet.Content>
  </Sheet.Portal>
</Sheet.Root>
