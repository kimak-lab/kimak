<!-- A form that records what it would submit. -->
<script lang="ts">
  import { CheckboxIndicator, CheckboxRoot } from "../index.js";
  import type { CheckboxRootProps } from "../types.js";

  let props: Omit<CheckboxRootProps, "children"> = $props();
</script>

<form aria-label="Signup">
  <CheckboxRoot aria-label="Accept terms" name="terms" {...props}>
    <CheckboxIndicator />
  </CheckboxRoot>
  <button type="reset">Reset</button>
</form>
