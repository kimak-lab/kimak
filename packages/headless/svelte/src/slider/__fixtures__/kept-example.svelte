<!-- A parent that hears every request and keeps its state: a function binding whose getter only
     follows the `value` prop of this fixture. -->
<script lang="ts">
  import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from "../index.js";

  let {
    value = [30],
    onValueChange,
  }: { value?: number[]; onValueChange: (value: number[]) => void } = $props();
</script>

<form aria-label="Settings">
  <SliderRoot name="volume" bind:value={() => value, onValueChange}>
    <SliderTrack><SliderRange /></SliderTrack>
    <SliderThumb aria-label="Volume" />
  </SliderRoot>
  <button type="reset">Reset</button>
</form>
