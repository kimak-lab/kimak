<!-- `bind:value` on a variable that starts undefined, so the group starts from its own default. -->
<script lang="ts">
  import { RadioGroupItem, RadioGroupRoot } from "../index.js";

  let value = $state<string | undefined>(undefined);
</script>

<RadioGroupRoot aria-label="Plan" bind:value>
  {#each ["free", "pro", "team"] as plan (plan)}
    <RadioGroupItem value={plan} aria-label={plan} />
  {/each}
</RadioGroupRoot>
<output>{value === undefined ? "undefined" : value || "none"}</output>
