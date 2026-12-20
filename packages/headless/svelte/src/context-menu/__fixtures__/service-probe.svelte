<script lang="ts">
  import type { DropdownMenuService } from "@kimak/core";
  import { untrack } from "svelte";
  import { useContextMenuService } from "../index.js";

  let { onService }: { onService: (service: DropdownMenuService) => void } = $props();

  // Runs before the sibling parts mount, so the test sees every ref write.
  untrack(() => onService)(useContextMenuService());
</script>
