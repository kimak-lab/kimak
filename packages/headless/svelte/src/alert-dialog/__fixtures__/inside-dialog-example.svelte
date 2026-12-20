<script lang="ts">
  import { Dialog } from "../../dialog/index.js";
  import { AlertDialog } from "../index.js";
</script>

<Dialog.Root>
  <Dialog.Trigger>Open settings</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Content aria-label="Settings">
      <AlertDialog.Root>
        <AlertDialog.Trigger>Reset</AlertDialog.Trigger>
        <AlertDialog.Portal>
          <AlertDialog.Content aria-label="Confirm reset">
            <AlertDialog.Cancel>Keep</AlertDialog.Cancel>
            <AlertDialog.Action>Reset now</AlertDialog.Action>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
