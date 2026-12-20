<script lang="ts">
  import type { DialogVariant } from "@kimak/core";
  import { Dialog } from "../index.js";
  import VariantProbe from "./variant-probe.svelte";

  let { variant }: { variant?: DialogVariant } = $props();
</script>

<Dialog.Root {variant}>
  <VariantProbe />
</Dialog.Root>
