<!-- `bind:value` through the sugar, on a variable that starts undefined. -->
<script lang="ts">
  import { RadioGroup, RadioGroupItem } from "../index.js";

  let value = $state<string | undefined>(undefined);
</script>

<RadioGroup aria-label="Density" bind:value>
  <RadioGroupItem value="default" aria-label="Default" />
  <RadioGroupItem value="compact" aria-label="Compact" />
</RadioGroup>
<output>{value === undefined ? "undefined" : value || "none"}</output>
<button type="button" onclick={() => (value = "compact")}>Compact from outside</button>
