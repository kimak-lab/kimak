<script lang="ts">
  import { FieldLabel, FieldRoot } from "../../field/index.js";
  import { SliderRoot, SliderThumb } from "../index.js";
</script>

<FieldRoot>
  <FieldLabel>Price</FieldLabel>
  <SliderRoot defaultValue={[20]}>
    <SliderThumb aria-labelledby="own" />
  </SliderRoot>
  <span id="own">Budget</span>
</FieldRoot>
