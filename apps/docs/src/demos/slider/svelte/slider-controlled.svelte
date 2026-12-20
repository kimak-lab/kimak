<script lang="ts">
  import { Slider } from "@kimak/ui-svelte";

  let value = $state([40]);
  let committed = $state([40]);
</script>

<div class="grid w-full max-w-sm gap-3">
  <Slider aria-label="Brightness" bind:value onValueCommit={(next) => (committed = next)} />
  <p class="text-sm text-muted-foreground">Value: {value[0]}. Committed: {committed[0]}.</p>
</div>
