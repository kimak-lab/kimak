<script lang="ts">
  import { Dialog } from "../index.js";

  // Starts `undefined`: `bind:open` must still receive every change.
  let open = $state<boolean | undefined>();
</script>

<span data-testid="state">{String(open)}</span>
<Dialog.Root bind:open>
  <Dialog.Trigger>Edit profile</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Content aria-label="Unbound">
      <button type="button">Save</button>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
