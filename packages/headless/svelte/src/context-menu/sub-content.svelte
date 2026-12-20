<!--
  @component
  The `role="menu"` panel of a submenu, labelled by its sub trigger. Focus moves into it when the
  submenu is opened with the keyboard. Mounted while the submenu is open, with `forceMount`, and
  until its exit animation finishes.
-->
<script lang="ts">
  import DropdownMenuSubContent from "../dropdown-menu/sub-content.svelte";
  import { useContextMenuSubService } from "./context.js";
  import type { ContextMenuSubContentProps } from "./types.js";

  // Not destructured: `children`, `as`, and `ref` travel to the dropdown menu part untouched.
  let props: ContextMenuSubContentProps = $props();
  useContextMenuSubService("ContextMenuSubContent");
</script>

<DropdownMenuSubContent {...props} />
