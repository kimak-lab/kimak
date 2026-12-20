<script lang="ts">
  import { AlertDialog } from "../index.js";

  // Starts `undefined`: `bind:open` must still receive every change.
  let open = $state<boolean | undefined>();
</script>

<span data-testid="state">{String(open)}</span>
<AlertDialog.Root bind:open>
  <AlertDialog.Trigger>Delete account</AlertDialog.Trigger>
  <AlertDialog.Portal>
    <AlertDialog.Content aria-label="Unbound">
      <AlertDialog.Cancel>Keep</AlertDialog.Cancel>
    </AlertDialog.Content>
  </AlertDialog.Portal>
</AlertDialog.Root>
