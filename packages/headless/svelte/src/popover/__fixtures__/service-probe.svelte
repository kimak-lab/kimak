<script lang="ts">
  import type { PopoverService } from "@kimak/core";
  import { untrack } from "svelte";
  import { usePopoverContext } from "../context.js";

  let { onService }: { onService: (service: PopoverService) => void } = $props();

  // Runs before the sibling parts mount, so the test sees every ref write.
  untrack(() => onService)(usePopoverContext().service);
</script>
