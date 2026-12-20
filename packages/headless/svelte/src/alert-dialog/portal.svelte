<!--
  @component
  Renders its children into `container` (default `document.body`), so the overlay and the content escape clipping and stacking ancestors.
-->
<script lang="ts">
  import DialogPortal from "../dialog/portal.svelte";
  import type { AlertDialogPortalProps } from "./types.js";

  // Not destructured: `children` and `as` travel to the dialog part untouched.
  let props: AlertDialogPortalProps = $props();
</script>

<DialogPortal {...props} />
