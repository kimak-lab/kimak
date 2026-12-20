<!--
  @component
  Renders its children into `container` (default `document.body`), so the tooltip escapes
  clipping and stacking ancestors. Renders nothing on the server and until mounted.
-->
<script lang="ts">
  import SharedPortal from "../portal.svelte";
  import type { TooltipPortalProps } from "./types.js";

  let { container = null, children }: TooltipPortalProps = $props();
</script>

<SharedPortal {container}>
  {@render children?.()}
</SharedPortal>
