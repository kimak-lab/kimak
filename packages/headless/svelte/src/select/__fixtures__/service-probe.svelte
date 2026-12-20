<script lang="ts">
  import type { SelectService } from "@kimak/core";
  import { untrack } from "svelte";
  import { useSelectService } from "../index.js";

  let { onService }: { onService: (service: SelectService) => void } = $props();

  // Runs before the sibling parts mount, so the test sees every ref write.
  untrack(() => onService)(useSelectService());
</script>
