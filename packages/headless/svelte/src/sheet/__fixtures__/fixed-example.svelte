<script lang="ts">
  import { Sheet } from "../index.js";

  let { onOpenChange }: { onOpenChange: (open: boolean) => void } = $props();
</script>

<!-- A parent that keeps its own state uses a function binding; a plain `open={false}` is only the starting value. -->
<Sheet.Root bind:open={() => false, () => {}} {onOpenChange}>
  <Sheet.Trigger>Open filters</Sheet.Trigger>
  <Sheet.Portal>
    <Sheet.Content aria-label="Fixed" />
  </Sheet.Portal>
</Sheet.Root>
