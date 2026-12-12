<script lang="ts">
  import { CheckboxIndicator, CheckboxRoot } from "../index.js";
  import type { CheckboxRootProps } from "../types.js";

  let props: Omit<CheckboxRootProps, "children"> = $props();
</script>

<label for="terms">Accept terms</label>
<CheckboxRoot id="terms" {...props}>
  <CheckboxIndicator />
</CheckboxRoot>
