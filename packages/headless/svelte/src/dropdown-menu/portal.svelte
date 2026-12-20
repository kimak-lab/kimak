<!--
  @component
  Renders its children into `container` (default `document.body`), so the menu escapes clipping
  and stacking ancestors. Renders nothing on the server and until mounted.
-->
<script lang="ts">
  import SharedPortal from "../portal.svelte";
  import type { DropdownMenuPortalProps } from "./types.js";

  let { container = null, children }: DropdownMenuPortalProps = $props();
</script>

<SharedPortal {container}>
  {@render children?.()}
</SharedPortal>
