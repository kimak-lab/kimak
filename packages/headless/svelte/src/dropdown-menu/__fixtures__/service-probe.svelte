<script lang="ts">
  import type { DropdownMenuService } from "@kimak/core";
  import { untrack } from "svelte";
  import { useDropdownMenuService } from "../index.js";

  let { onService }: { onService: (service: DropdownMenuService) => void } = $props();

  // Runs before the sibling parts mount, so the test sees every ref write.
  untrack(() => onService)(useDropdownMenuService());
</script>
