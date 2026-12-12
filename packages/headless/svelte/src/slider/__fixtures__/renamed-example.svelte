<!-- A root whose props change while the user has already moved a thumb. The props are constant
     except `name` and the hidden inputs' class, which a button changes. -->
<script lang="ts">
  import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from "../index.js";

  let name = $state("volume");
  let inputClass = $state<string | undefined>(undefined);
</script>

<form aria-label="Settings">
  <SliderRoot {name} defaultValue={[20, 80]} hiddenInputProps={{ class: inputClass }}>
    <SliderTrack><SliderRange /></SliderTrack>
    <SliderThumb aria-label="Minimum" />
    <SliderThumb index={1} aria-label="Maximum" />
  </SliderRoot>
</form>
<button
  type="button"
  onclick={() => {
    name = "renamed";
    inputClass = "hidden-input";
  }}
>
  Rename
</button>
