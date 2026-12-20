<script lang="ts">
  import { untrack } from "svelte";
  import { useSelect } from "../index.js";

  let { onCapture }: { onCapture: (setValue: (next: string) => void) => void } = $props();
  const getSelect = useSelect();
  // The getter is read when `setValue` is called, outside any effect.
  untrack(() => onCapture)((next) => untrack(getSelect).setValue(next));
</script>
