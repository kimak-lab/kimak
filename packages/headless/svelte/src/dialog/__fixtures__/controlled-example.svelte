<script lang="ts">
  import { Dialog } from "../index.js";

  let open = $state(false);
</script>

<span data-testid="state">{open ? "open" : "closed"}</span>
<Dialog.Root bind:open>
  <Dialog.Trigger>Edit profile</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Content aria-label="Controlled">
      <button type="button">Save</button>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
