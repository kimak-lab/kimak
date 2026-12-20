<script lang="ts">
  import { RadioGroup, RadioGroupItem, type RadioGroupProps } from "../index.js";

  let props: Omit<RadioGroupProps, "children"> = $props();
</script>

<RadioGroup aria-label="Density" name="density" defaultValue="default" {...props}>
  <RadioGroupItem value="default" aria-label="Default" />
  <RadioGroupItem value="compact" aria-label="Compact" />
</RadioGroup>
