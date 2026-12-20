<script lang="ts">
  import type { DropdownMenuVariant } from "@kimak/core";
  import { DropdownMenuRoot } from "../index.js";
  import VariantProbe from "./variant-probe.svelte";

  let {
    variant,
    onVariant,
  }: { variant?: DropdownMenuVariant; onVariant: (variant: DropdownMenuVariant) => void } =
    $props();
</script>

<DropdownMenuRoot {variant}>
  <VariantProbe {onVariant} />
</DropdownMenuRoot>
