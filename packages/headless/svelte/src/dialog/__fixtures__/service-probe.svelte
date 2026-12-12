<script lang="ts">
  import type { DialogService } from "@kimak/core";
  import { untrack } from "svelte";
  import { useDialogService } from "../index.js";

  let { onService }: { onService: (service: DialogService) => void } = $props();

  // Runs before the sibling parts mount, so the test sees every ref write.
  untrack(() => onService)(useDialogService());
</script>
