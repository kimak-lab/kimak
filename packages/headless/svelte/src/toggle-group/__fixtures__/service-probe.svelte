<script lang="ts">
  import type { ToggleGroupService } from "@kimak/core";
  import { untrack } from "svelte";
  import { useToggleGroupContext } from "../context.js";

  let { onService }: { onService: (service: ToggleGroupService) => void } = $props();

  untrack(() => onService)(useToggleGroupContext().service);
</script>
