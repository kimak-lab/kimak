<script lang="ts">
  import { RadioGroupItem, RadioGroupRoot } from "../index.js";
  import Summary from "./summary.svelte";
</script>

<RadioGroupRoot aria-label="Plan">
  <RadioGroupItem value="free" aria-label="Free" />
  <RadioGroupItem value="pro" aria-label="Pro" />
  <Summary />
</RadioGroupRoot>
