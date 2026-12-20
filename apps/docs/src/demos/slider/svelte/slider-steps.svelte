<script lang="ts">
  import { Slider } from "@kimak/ui-svelte";

  let value = $state([21]);
</script>

<div class="grid w-full max-w-sm gap-3">
  <p class="text-sm font-medium">Temperature: {value[0]} °C</p>
  <Slider aria-label="Temperature" min={16} max={30} step={0.5} largeStep={2} bind:value />
</div>
