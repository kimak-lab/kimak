<script lang="ts">
  import { Dialog } from "../index.js";
</script>

<Dialog.Root>
  <Dialog.Trigger>Open</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Content as="section" data-testid="custom" aria-label="Custom" />
  </Dialog.Portal>
</Dialog.Root>
