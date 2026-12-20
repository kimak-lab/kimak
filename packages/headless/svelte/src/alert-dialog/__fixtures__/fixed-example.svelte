<script lang="ts">
  import { AlertDialog } from "../index.js";

  let { onOpenChange }: { onOpenChange: (open: boolean) => void } = $props();
</script>

<!-- A parent that keeps its own state uses a function binding; a plain `open` is only the starting value. -->
<AlertDialog.Root bind:open={() => true, () => {}} {onOpenChange}>
  <AlertDialog.Portal>
    <AlertDialog.Content aria-label="Fixed">
      <AlertDialog.Cancel>Keep</AlertDialog.Cancel>
      <AlertDialog.Action>Delete</AlertDialog.Action>
    </AlertDialog.Content>
  </AlertDialog.Portal>
</AlertDialog.Root>
