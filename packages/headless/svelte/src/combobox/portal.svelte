<!--
  @component
  Renders its children into `container` (default `document.body`), so the list escapes clipping
  and stacking ancestors. Renders nothing on the server and until mounted.
-->
<script lang="ts">
  import SharedPortal from "../portal.svelte";
  import type { ComboboxPortalProps } from "./types.js";

  let { container = null, children }: ComboboxPortalProps = $props();
</script>

<SharedPortal {container}>
  {@render children?.()}
</SharedPortal>
