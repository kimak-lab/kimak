<script lang="ts">
  import { RadioGroupItem, RadioGroupRoot } from "../index.js";

  let value = $state("pro");
</script>

<RadioGroupRoot aria-label="Plan" bind:value>
  {#each ["free", "pro", "team"] as plan (plan)}
    <RadioGroupItem value={plan} aria-label={plan} />
  {/each}
</RadioGroupRoot>
<output>{value}</output>
<button type="button" onclick={() => (value = "free")}>Free from outside</button>
<button type="button" onclick={() => (value = "")}>Clear from outside</button>
