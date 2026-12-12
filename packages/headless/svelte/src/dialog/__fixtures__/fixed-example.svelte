<script lang="ts">
  import { Dialog } from "../index.js";

  let { onOpenChange }: { onOpenChange: (open: boolean) => void } = $props();
</script>

<!-- A parent that keeps its own state uses a function binding; a plain `open={false}` is only the starting value. -->
<Dialog.Root bind:open={() => false, () => {}} {onOpenChange}>
  <Dialog.Trigger>Edit profile</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Content aria-label="Fixed" />
  </Dialog.Portal>
</Dialog.Root>
