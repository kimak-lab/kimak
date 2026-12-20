<!--
  @component
  The `<span>` that shows the keyboard shortcut of the item it is in, such as `⌘K`. It is
  decorative text: the menu does not bind the shortcut.
-->
<script lang="ts">
  import DropdownMenuShortcut from "../dropdown-menu/shortcut.svelte";
  import { useContextMenuService } from "./context.js";
  import type { ContextMenuShortcutProps } from "./types.js";

  // Not destructured: `children`, `as`, and `ref` travel to the dropdown menu part untouched.
  let props: ContextMenuShortcutProps = $props();
  useContextMenuService();
</script>

<DropdownMenuShortcut {...props} />
