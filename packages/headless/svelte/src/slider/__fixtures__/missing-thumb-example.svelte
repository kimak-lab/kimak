<script lang="ts">
  import { SliderRoot, SliderThumb } from "../index.js";
</script>

<SliderRoot defaultValue={[50]}>
  <SliderThumb aria-label="Volume" />
  <SliderThumb index={1} aria-label="Missing" />
</SliderRoot>
