<script lang="ts">
  import { Label } from "../../label/index.js";
  import { RadioGroup, RadioGroupItem, type RadioGroupProps } from "../index.js";

  let props: Omit<RadioGroupProps, "children"> = $props();
</script>

<RadioGroup aria-label="Density" defaultValue="default" {...props}>
  <RadioGroupItem value="default" id="r1" />
  <Label for="r1">Default</Label>
  <RadioGroupItem value="compact" id="r2" />
  <Label for="r2">Compact</Label>
</RadioGroup>
