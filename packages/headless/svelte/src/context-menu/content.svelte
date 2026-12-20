<!--
  @component
  The `role="menu"` panel. It has no trigger to be labelled by: pass an `aria-label`. Its handlers
  move the highlight with the arrow keys, Home, End, and typeahead, activate the highlighted
  item, and close the menu on Tab. Mounted while the menu is open, with `forceMount`, and until
  its exit animation finishes; `data-state` switches to `closed` when the exit starts.
-->
<script lang="ts">
  import DropdownMenuContent from "../dropdown-menu/content.svelte";
  import { useContextMenuService } from "./context.js";
  import type { ContextMenuContentProps } from "./types.js";

  // Not destructured: `children`, `as`, and `ref` travel to the dropdown menu part untouched.
  let props: ContextMenuContentProps = $props();
  useContextMenuService();
</script>

<DropdownMenuContent {...props} />
