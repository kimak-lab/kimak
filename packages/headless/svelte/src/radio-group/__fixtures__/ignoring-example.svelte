<!-- A parent that owns the value and ignores every request, including a form reset: a function
     binding whose setter does nothing. Buttons change the value from outside. -->
<script lang="ts">
  import { RadioGroupItem, RadioGroupRoot } from "../index.js";

  let value = $state("free");
</script>

<form aria-label="Plan form">
  <RadioGroupRoot aria-label="Plan" name="plan" bind:value={() => value, () => {}}>
    {#each ["free", "pro", "team"] as plan (plan)}
      <RadioGroupItem value={plan} aria-label={plan} />
    {/each}
  </RadioGroupRoot>
  <button type="reset">Reset</button>
</form>
<button type="button" onclick={() => (value = "pro")}>Set pro</button>
<button type="button" onclick={() => (value = "")}>Clear</button>
