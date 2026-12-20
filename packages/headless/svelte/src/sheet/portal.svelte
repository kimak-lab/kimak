<!--
  @component
  Renders its children into `container` (default `document.body`), so the overlay and the content escape clipping and stacking ancestors.
-->
<script lang="ts">
  import DialogPortal from "../dialog/portal.svelte";
  import type { SheetPortalProps } from "./types.js";

  // Not destructured: `children` and `as` travel to the dialog part untouched.
  let props: SheetPortalProps = $props();
</script>

<DialogPortal {...props} />
