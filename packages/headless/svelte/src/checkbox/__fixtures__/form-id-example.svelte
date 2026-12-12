<!-- Two forms, and a checkbox outside both that joins one by id. -->
<script lang="ts">
  import { CheckboxIndicator, CheckboxRoot } from "../index.js";

  let { form = "signup" }: { form?: string } = $props();
</script>

<form id="signup" aria-label="Signup"><button type="reset">Reset signup</button></form>
<form id="survey" aria-label="Survey"><button type="reset">Reset survey</button></form>
<CheckboxRoot aria-label="Accept terms" name="terms" {form}>
  <CheckboxIndicator />
</CheckboxRoot>
