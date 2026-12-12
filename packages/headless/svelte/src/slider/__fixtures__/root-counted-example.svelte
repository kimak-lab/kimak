<!-- A root and a track whose consumer props carry a probe: it fires when their props derive. -->
<script lang="ts">
  import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from "../index.js";

  let { onCompute }: { onCompute: (part: "root" | "track") => void } = $props();

  const rootProbe = {
    get "data-probe"() {
      onCompute("root");
      return undefined;
    },
  };
  const trackProbe = {
    get "data-probe"() {
      onCompute("track");
      return undefined;
    },
  };
</script>

<SliderRoot defaultValue={[20, 80]} {...rootProbe}>
  <SliderTrack {...trackProbe}><SliderRange /></SliderTrack>
  <SliderThumb aria-label="Minimum" />
  <SliderThumb index={1} aria-label="Maximum" />
</SliderRoot>
