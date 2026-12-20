<script lang="ts">
  import type { ComboboxService } from "@kimak/core";
  import { untrack } from "svelte";
  import { useComboboxService } from "../index.js";

  let { onService }: { onService: (service: ComboboxService) => void } = $props();

  // Runs before the sibling parts mount, so the test sees every ref write.
  untrack(() => onService)(useComboboxService());
</script>
