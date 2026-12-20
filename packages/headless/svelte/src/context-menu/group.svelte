<!--
  @component
  The `role="group"` `<div>` that groups related items. It is labelled by the `ContextMenuLabel`
  inside it, while one is rendered.
-->
<script lang="ts">
  import DropdownMenuGroup from "../dropdown-menu/group.svelte";
  import { useContextMenuService } from "./context.js";
  import type { ContextMenuGroupProps } from "./types.js";

  // Not destructured: `children`, `as`, and `ref` travel to the dropdown menu part untouched.
  let props: ContextMenuGroupProps = $props();
  useContextMenuService();
</script>

<DropdownMenuGroup {...props} />
