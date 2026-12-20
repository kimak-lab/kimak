<!--
  @component
  The backdrop behind the content. Mounted while the alert dialog is open, with `forceMount`, and until its exit animation finishes.
-->
<script lang="ts">
  import DialogOverlay from "../dialog/overlay.svelte";
  import type { AlertDialogOverlayProps } from "./types.js";

  // Not destructured: `children` and `as` travel to the dialog part untouched.
  let props: AlertDialogOverlayProps = $props();
</script>

<DialogOverlay {...props} />
