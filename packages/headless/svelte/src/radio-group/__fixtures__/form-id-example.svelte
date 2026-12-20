<!-- Two forms, and a group outside both that joins one by id. -->
<script lang="ts">
  import { RadioGroupItem, RadioGroupRoot } from "../index.js";

  let { form = "signup" }: { form?: string } = $props();
</script>

<form id="signup" aria-label="Signup"><button type="reset">Reset signup</button></form>
<form id="survey" aria-label="Survey"><button type="reset">Reset survey</button></form>
<RadioGroupRoot aria-label="Plan" name="plan" {form}>
  <RadioGroupItem value="free" aria-label="Free" />
  <RadioGroupItem value="pro" aria-label="Pro" />
</RadioGroupRoot>
