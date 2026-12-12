<script lang="ts">
  import { SliderRoot, SliderThumb } from "../index.js";
  import Summary from "./summary.svelte";
</script>

<SliderRoot defaultValue={[10, 20]}>
  <SliderThumb aria-label="Minimum" />
  <SliderThumb index={1} aria-label="Maximum" />
  <Summary />
</SliderRoot>
