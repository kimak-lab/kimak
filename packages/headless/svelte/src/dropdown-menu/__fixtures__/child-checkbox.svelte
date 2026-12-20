<script lang="ts">
  import { DropdownMenuCheckboxItem } from "../index.js";

  let { checked }: { checked: boolean } = $props();
</script>

<DropdownMenuCheckboxItem {checked}>Toolbar</DropdownMenuCheckboxItem>
