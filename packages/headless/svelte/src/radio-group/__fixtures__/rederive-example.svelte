<!-- A group whose `invalid` flag the test flips, so every item derives its props again without
     any item's checked state changing. -->
<script lang="ts">
  import { RadioGroupItem, RadioGroupRoot } from "../index.js";

  let invalid = $state(false);
</script>

<RadioGroupRoot aria-label="Plan" name="plan" defaultValue="pro" {invalid}>
  {#each ["free", "pro", "team"] as value (value)}
    <RadioGroupItem {value} aria-label={value} />
  {/each}
</RadioGroupRoot>
<button type="button" onclick={() => (invalid = !invalid)}>Flip invalid</button>
