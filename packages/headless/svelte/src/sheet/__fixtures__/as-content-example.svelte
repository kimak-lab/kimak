<script lang="ts">
  import { Sheet } from "../index.js";
</script>

<Sheet.Root>
  <Sheet.Trigger>Open</Sheet.Trigger>
  <Sheet.Portal>
    <Sheet.Content as="aside" data-testid="custom" aria-label="Custom" />
  </Sheet.Portal>
</Sheet.Root>
