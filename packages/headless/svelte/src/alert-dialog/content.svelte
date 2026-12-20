<!--
  @component
  The alert dialog panel (`role="alertdialog"`), labelled by `AlertDialogTitle` and described by `AlertDialogDescription`. While open it starts the alert dialog behavior (focus on the cancel button, Escape, the scroll lock, and the inert page). Mounted while open, with `forceMount`, and until its exit animation finishes.
-->
<script lang="ts">
  import DialogContent from "../dialog/content.svelte";
  import type { AlertDialogContentProps } from "./types.js";

  // Not destructured: `children` and `as` travel to the dialog part untouched.
  let props: AlertDialogContentProps = $props();
</script>

<DialogContent {...props} />
