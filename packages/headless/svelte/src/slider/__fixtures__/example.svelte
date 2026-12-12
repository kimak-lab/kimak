<!-- A slider with one labelled thumb per entry of `defaultValue` (or `value`). -->
<script lang="ts">
  import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from "../index.js";
  import type { SliderRootProps } from "../types.js";

  const LABELS = ["Minimum", "Maximum", "Third"];

  let props: Omit<SliderRootProps, "children"> = $props();
  const indexes = $derived(
    Array.from({ length: (props.value ?? props.defaultValue ?? [0]).length }, (_, index) => index),
  );
</script>

<SliderRoot {...props}>
  <SliderTrack>
    <SliderRange />
  </SliderTrack>
  {#each indexes as index (index)}
    <SliderThumb {index} aria-label={indexes.length === 1 ? "Volume" : LABELS[index]} />
  {/each}
</SliderRoot>
