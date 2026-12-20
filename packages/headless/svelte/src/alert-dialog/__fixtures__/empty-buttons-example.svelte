<script lang="ts">
  import { AlertDialog } from "../index.js";
</script>

<AlertDialog.Root defaultOpen>
  <AlertDialog.Portal>
    <AlertDialog.Content aria-label="Empty">
      <AlertDialog.Cancel aria-label="Keep" />
      <AlertDialog.Action aria-label="Delete" />
    </AlertDialog.Content>
  </AlertDialog.Portal>
</AlertDialog.Root>
