<!-- `bind:value` on a variable that starts undefined, so the slider starts from its own default. -->
<script lang="ts">
  import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from "../index.js";

  let value = $state<number[] | undefined>(undefined);
</script>

<SliderRoot bind:value>
  <SliderTrack><SliderRange /></SliderTrack>
  <SliderThumb aria-label="Volume" />
</SliderRoot>
<output>{value === undefined ? "undefined" : value.join(",")}</output>
