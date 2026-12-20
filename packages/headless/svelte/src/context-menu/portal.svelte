<!--
  @component
  Renders its children into `container` (default `document.body`), so the menu escapes clipping
  and stacking ancestors. Renders nothing on the server and until mounted.
-->
<script lang="ts">
  import DropdownMenuPortal from "../dropdown-menu/portal.svelte";
  import { useContextMenuService } from "./context.js";
  import type { ContextMenuPortalProps } from "./types.js";

  // Not destructured: `children`, `as`, and `ref` travel to the dropdown menu part untouched.
  let props: ContextMenuPortalProps = $props();
  useContextMenuService();
</script>

<DropdownMenuPortal {...props} />
