<script lang="ts">
  import type { DialogVariant } from "@kimak/core";
  import { Dialog } from "../index.js";

  let { variant }: { variant: DialogVariant } = $props();
  let count = $state(0);
</script>

<Dialog.Root {variant} defaultOpen>
  <Dialog.Portal>
    <Dialog.Content aria-label="Counter">
      <button type="button" onclick={() => (count += 1)}>Count {count}</button>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
