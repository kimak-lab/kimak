<script lang="ts">
  import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent } from "../index.js";

  let { checked = false }: { checked?: boolean | "indeterminate" } = $props();
</script>

<DropdownMenu defaultOpen>
  <DropdownMenuContent aria-label="View">
    <DropdownMenuCheckboxItem {checked}>Toolbar</DropdownMenuCheckboxItem>
  </DropdownMenuContent>
</DropdownMenu>
