<script lang="ts">
  import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "../../field/index.js";
  import type { FieldRootProps } from "../../field/types.js";
  import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from "../index.js";
  import type { SliderRootProps } from "../types.js";

  let {
    sliderProps = {},
    ...fieldProps
  }: Omit<FieldRootProps, "children"> & { sliderProps?: Omit<SliderRootProps, "children"> } =
    $props();
</script>

<form aria-label="Settings">
  <FieldRoot {...fieldProps}>
    <FieldLabel>Price</FieldLabel>
    <SliderRoot name="price" defaultValue={[20, 80]} {...sliderProps}>
      <SliderTrack>
        <SliderRange />
      </SliderTrack>
      <SliderThumb />
      <SliderThumb index={1} />
    </SliderRoot>
    <FieldDescription>Per night.</FieldDescription>
    <FieldError>Pick a narrower range.</FieldError>
  </FieldRoot>
</form>
