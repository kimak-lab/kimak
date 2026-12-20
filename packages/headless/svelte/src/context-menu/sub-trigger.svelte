<!--
  @component
  The `role="menuitem"` that opens a submenu. It is an item of the menu around the submenu and the
  trigger of the submenu: the arrow key that points toward it, Enter, and Space open it, the
  pointer opens it after a short rest, and a click opens it at once. While `disabled` it does not
  open its submenu and does not run your `onclick`.
-->
<script lang="ts">
  import DropdownMenuSubTrigger from "../dropdown-menu/sub-trigger.svelte";
  import { useContextMenuSubService } from "./context.js";
  import type { ContextMenuSubTriggerProps } from "./types.js";

  // Not destructured: `children`, `as`, and `ref` travel to the dropdown menu part untouched.
  let props: ContextMenuSubTriggerProps = $props();
  useContextMenuSubService("ContextMenuSubTrigger");
</script>

<DropdownMenuSubTrigger {...props} />
