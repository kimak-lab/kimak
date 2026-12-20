<script lang="ts">
  import type { HoverCardService } from "@kimak/core";
  import { untrack } from "svelte";
  import { useHoverCardContext } from "../context.js";

  let { onService }: { onService: (service: HoverCardService) => void } = $props();

  // Runs before the sibling parts mount, so the test sees every ref write.
  untrack(() => onService)(useHoverCardContext().service);
</script>
