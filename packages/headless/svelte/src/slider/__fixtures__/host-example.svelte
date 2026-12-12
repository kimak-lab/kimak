<script lang="ts">
  import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from "../index.js";
  import type { PartRef } from "../../types.js";

  let {
    rootRef,
    thumbRef,
    onkeydown,
  }: {
    rootRef?: PartRef<HTMLDivElement>;
    thumbRef?: PartRef<HTMLSpanElement>;
    onkeydown?: (event: KeyboardEvent) => void;
  } = $props();
</script>

<SliderRoot defaultValue={[50]} ref={rootRef} class="slider">
  <SliderTrack class="track">
    <SliderRange class="range" />
  </SliderTrack>
  <SliderThumb aria-label="Volume" ref={thumbRef} class="thumb" {onkeydown} />
</SliderRoot>
