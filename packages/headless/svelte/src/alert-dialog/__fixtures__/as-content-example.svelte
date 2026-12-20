<script lang="ts">
  import { AlertDialog } from "../index.js";
</script>

<AlertDialog.Root>
  <AlertDialog.Trigger>Open</AlertDialog.Trigger>
  <AlertDialog.Portal>
    <AlertDialog.Content as="section" data-testid="custom" aria-label="Custom" />
  </AlertDialog.Portal>
</AlertDialog.Root>
