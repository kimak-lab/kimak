<!--
  @component
  Renders its children into `container` (default `document.body`), so the card escapes clipping
  and stacking ancestors. Renders nothing on the server and until mounted.
-->
<script lang="ts">
  import SharedPortal from "../portal.svelte";
  import type { HoverCardPortalProps } from "./types.js";

  let { container = null, children }: HoverCardPortalProps = $props();
</script>

<SharedPortal {container}>
  {@render children?.()}
</SharedPortal>
