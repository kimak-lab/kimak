<script lang="ts">
  import { Field, FieldDescription, FieldLabel } from "../../field/index.js";
  import { Slider } from "../index.js";

  let {
    invalid = false,
    withDescription = true,
  }: { invalid?: boolean; withDescription?: boolean } = $props();
</script>

<Field {invalid}>
  <FieldLabel>Price</FieldLabel>
  <Slider name="price" defaultValue={[20, 80]} />
  {#if withDescription}
    <FieldDescription>Per night.</FieldDescription>
  {/if}
</Field>
