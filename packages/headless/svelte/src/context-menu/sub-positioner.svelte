<!--
  @component
  The fixed-position wrapper that places the submenu on the inline-end side of its sub trigger
  (left in right-to-left text). Mounted while the submenu is open, with `forceMount`, and until
  the exit animations below it finish. While open it starts the context menu behavior for the
  submenu: positioning, dismissal, and focus.
-->
<script lang="ts">
  import DropdownMenuSubPositioner from "../dropdown-menu/sub-positioner.svelte";
  import { useContextMenuSubService } from "./context.js";
  import type { ContextMenuSubPositionerProps } from "./types.js";

  // Not destructured: `children`, `as`, and `ref` travel to the dropdown menu part untouched.
  let props: ContextMenuSubPositionerProps = $props();
  useContextMenuSubService("ContextMenuSubPositioner");
</script>

<DropdownMenuSubPositioner {...props} />
