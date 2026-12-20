<script lang="ts">
  import { AlertDialog } from "../index.js";

  let open = $state(false);
</script>

<span data-testid="state">{open ? "open" : "closed"}</span>
<AlertDialog.Root bind:open>
  <AlertDialog.Trigger>Delete account</AlertDialog.Trigger>
  <AlertDialog.Portal>
    <AlertDialog.Content aria-label="Controlled">
      <AlertDialog.Cancel>Keep</AlertDialog.Cancel>
    </AlertDialog.Content>
  </AlertDialog.Portal>
</AlertDialog.Root>
