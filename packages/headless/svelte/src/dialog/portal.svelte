<!--
  @component
  Renders its children into `container` (default `document.body`), so the
  overlay and the content escape clipping and stacking ancestors. Renders
  nothing on the server and until mounted.
-->
<script lang="ts">
  import SharedPortal from "../portal.svelte";
  import type { DialogPortalProps } from "./types.js";

  let { container = null, children }: DialogPortalProps = $props();
</script>

<SharedPortal {container}>
  {@render children?.()}
</SharedPortal>
