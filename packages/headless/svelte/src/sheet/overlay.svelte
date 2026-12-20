<!--
  @component
  The backdrop behind the content. Mounted while the sheet is open, with `forceMount`, and until its exit animation finishes.
-->
<script lang="ts">
  import DialogOverlay from "../dialog/overlay.svelte";
  import type { SheetOverlayProps } from "./types.js";

  // Not destructured: `children` and `as` travel to the dialog part untouched.
  let props: SheetOverlayProps = $props();
</script>

<DialogOverlay {...props} />
