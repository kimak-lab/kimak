<script lang="ts">
  import type { DropdownMenuVariant } from "@kimak/core";
  import { untrack } from "svelte";
  import { useDropdownMenuVariant } from "../index.js";

  let { onVariant }: { onVariant: (variant: DropdownMenuVariant) => void } = $props();
  const getVariant = useDropdownMenuVariant();

  $effect(() => {
    const variant = getVariant();
    untrack(() => onVariant(variant));
  });
</script>
