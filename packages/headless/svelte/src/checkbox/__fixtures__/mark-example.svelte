<script lang="ts">
  import { CheckboxIndicator, CheckboxRoot } from "../index.js";
  import Mark from "./mark.svelte";
</script>

<CheckboxRoot aria-label="Accept terms" defaultChecked="indeterminate">
  <CheckboxIndicator>
    <Mark />
  </CheckboxIndicator>
</CheckboxRoot>
