<!--
  @component
  The visible name of a group. Inside a `ContextMenuGroup` it takes the id the group references,
  so an `id` prop is ignored there. It is not an item: it cannot be highlighted or focused.
-->
<script lang="ts">
  import DropdownMenuLabel from "../dropdown-menu/label.svelte";
  import { useContextMenuService } from "./context.js";
  import type { ContextMenuLabelProps } from "./types.js";

  // Not destructured: `children`, `as`, and `ref` travel to the dropdown menu part untouched.
  let props: ContextMenuLabelProps = $props();
  useContextMenuService();
</script>

<DropdownMenuLabel {...props} />
