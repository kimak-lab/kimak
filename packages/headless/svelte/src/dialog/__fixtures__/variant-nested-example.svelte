<script lang="ts">
  import type { DialogVariant } from "@kimak/core";
  import { Dialog } from "../index.js";

  let { variant }: { variant: DialogVariant } = $props();
</script>

<Dialog.Root {variant}>
  <Dialog.Trigger>Open outer</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Content aria-label="Outer">
      <Dialog.Root>
        <Dialog.Trigger>Open inner</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Content aria-label="Inner" />
        </Dialog.Portal>
      </Dialog.Root>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
