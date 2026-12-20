<script lang="ts">
  import type { RadioGroupService } from "@kimak/core";
  import { untrack } from "svelte";
  import { useRadioGroupContext } from "../context.js";

  let { onService }: { onService: (service: RadioGroupService) => void } = $props();

  untrack(() => onService)(useRadioGroupContext().service);
</script>
