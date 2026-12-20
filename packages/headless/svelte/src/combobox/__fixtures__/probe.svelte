<script lang="ts">
  import { untrack } from "svelte";

  let { onMount }: { onMount: () => void } = $props();

  untrack(() => onMount)();
</script>
