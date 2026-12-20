<!--
  @component
  The `role="separator"` line between two sets of items.
-->
<script lang="ts">
  import DropdownMenuSeparator from "../dropdown-menu/separator.svelte";
  import { useContextMenuService } from "./context.js";
  import type { ContextMenuSeparatorProps } from "./types.js";

  // Not destructured: `children`, `as`, and `ref` travel to the dropdown menu part untouched.
  let props: ContextMenuSeparatorProps = $props();
  useContextMenuService();
</script>

<DropdownMenuSeparator {...props} />
