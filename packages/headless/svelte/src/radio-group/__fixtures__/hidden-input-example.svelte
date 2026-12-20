<script lang="ts">
  import { RadioGroupItem, RadioGroupRoot } from "../index.js";

  let { onchange }: { onchange: (event: Event) => void } = $props();
</script>

<RadioGroupRoot aria-label="Plan" name="plan">
  <RadioGroupItem value="free" aria-label="Free" hiddenInputProps={{ onchange }} />
  <RadioGroupItem value="pro" aria-label="Pro" hiddenInputProps={{ onchange }} />
</RadioGroupRoot>
