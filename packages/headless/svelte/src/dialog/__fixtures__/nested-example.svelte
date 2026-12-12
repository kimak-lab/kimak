<script lang="ts">
  import { Dialog } from "../index.js";
</script>

<Dialog.Root>
  <Dialog.Trigger>Open outer</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Overlay />
    <Dialog.Content aria-label="Outer">
      <Dialog.Root>
        <Dialog.Trigger>Open inner</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay />
          <Dialog.Content aria-label="Inner">
            <button type="button">Inner action</button>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
