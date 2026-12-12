<script lang="ts">
  import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from "../index.js";

  let value = $state([30]);
</script>

<form aria-label="Settings">
  <SliderRoot name="volume" bind:value>
    <SliderTrack><SliderRange /></SliderTrack>
    <SliderThumb aria-label="Volume" />
  </SliderRoot>
</form>
<output>{value.join(",")}</output>
<button type="button" onclick={() => (value = [70])}>Set to 70 from outside</button>
