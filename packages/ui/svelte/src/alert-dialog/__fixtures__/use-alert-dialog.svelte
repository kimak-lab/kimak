<script lang="ts">
  import { AlertDialog } from "../index.js";
  import Confirm from "./confirm.svelte";
</script>

<AlertDialog>
  <AlertDialog.Trigger>Delete account</AlertDialog.Trigger>
  <AlertDialog.Content aria-label="Confirm">
    <Confirm />
  </AlertDialog.Content>
</AlertDialog>
