<script lang="ts">
  import { Button, Progress } from "@kimak/ui-svelte";

  const STEPS = 8;
  let step = $state(3);
</script>

<Progress
  value={step}
  max={STEPS}
  aria-label="Checkout"
  aria-valuetext={`Step ${step} of ${STEPS}`}
  class="w-60"
/>
<span class="w-20 text-sm">Step {step} of {STEPS}</span>
<Button variant="outline" size="sm" disabled={step === 0} onclick={() => step--}>Back</Button>
<Button variant="outline" size="sm" disabled={step === STEPS} onclick={() => step++}>Next</Button>
