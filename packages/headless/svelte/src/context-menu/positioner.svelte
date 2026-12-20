<!--
  @component
  The fixed-position wrapper that places the content with its top start corner at the point the
  menu was opened at (flipping and shifting to stay in view). Mounted while the menu is open, with
  `forceMount`, and until the exit animations below it finish. While open it starts the context
  menu behavior: positioning, dismissal, focus, and for a modal menu the scroll lock and the
  inert page.
-->
<script lang="ts">
  import DropdownMenuPositioner from "../dropdown-menu/positioner.svelte";
  import { useContextMenuService } from "./context.js";
  import type { ContextMenuPositionerProps } from "./types.js";

  // Not destructured: `children`, `as`, and `ref` travel to the dropdown menu part untouched.
  let props: ContextMenuPositionerProps = $props();
  useContextMenuService();
</script>

<DropdownMenuPositioner {...props} />
