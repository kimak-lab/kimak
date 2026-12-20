<script lang="ts">
  import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
  } from "../index.js";
</script>

<AlertDialog defaultOpen>
  <AlertDialogContent aria-label="Empty">
    <AlertDialogCancel aria-label="Keep" />
    <AlertDialogAction aria-label="Delete" />
  </AlertDialogContent>
</AlertDialog>
