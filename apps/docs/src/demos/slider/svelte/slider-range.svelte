<script lang="ts">
  import { Slider } from "@kimak/ui-svelte";

  const thumbNames = ["Minimum price", "Maximum price"];
  let value = $state([25, 75]);
</script>

<div class="grid w-full max-w-sm gap-3">
  <p class="text-sm font-medium">Price: ${value[0]} to ${value[1]}</p>
  <Slider bind:value thumbProps={(index) => ({ "aria-label": thumbNames[index] })} />
</div>
