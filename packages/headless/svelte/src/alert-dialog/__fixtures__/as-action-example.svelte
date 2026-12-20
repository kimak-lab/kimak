<script lang="ts">
  import { AlertDialog } from "../index.js";
</script>

<AlertDialog.Root defaultOpen>
  <AlertDialog.Portal>
    <AlertDialog.Content aria-label="Confirm">
      <AlertDialog.Cancel>Keep</AlertDialog.Cancel>
      <AlertDialog.Action as="a" data-testid="custom">Delete</AlertDialog.Action>
    </AlertDialog.Content>
  </AlertDialog.Portal>
</AlertDialog.Root>
