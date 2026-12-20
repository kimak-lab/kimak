<script lang="ts">
  import type { TooltipService } from "@kimak/core";
  import { untrack } from "svelte";
  import { useTooltipContext } from "../context.js";

  let { onService }: { onService: (service: TooltipService) => void } = $props();

  // Runs before the sibling parts mount, so the test sees every ref write.
  untrack(() => onService)(useTooltipContext().service);
</script>
